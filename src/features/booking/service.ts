import crypto from "node:crypto";
import { computeRoomAvailabilityInTx } from "@/features/availability/service";
import {
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
} from "@/features/booking/whatsapp";
import { pickLocalized } from "@/features/localization/dictionary";
import { calculateStayPrice, isLargeBedRoom } from "@/features/pricing/calculator";
import { listPricingSeasons } from "@/features/pricing/service";
import { getRoomById, listRooms } from "@/features/rooms/service";
import { recordAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import type {
  BookingRequest,
  BookingStatus,
  Currency,
  Locale,
  NationalityCategory,
  NightlyRateItem,
  StaffUser,
} from "@/types/hotel";

export { buildBookingWhatsAppMessage, buildWhatsAppUrl };

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface BookingRow {
  id: string;
  reference_code: string;
  nationality_category: NationalityCategory;
  currency: Currency;
  arrival_date: string;
  departure_date: string;
  nights: number;
  adults: number;
  children: number;
  couple_shared_bed?: number | boolean;
  rooms_count: number;
  room_type_id: string;
  room_name_snapshot: string;
  guest_name: string;
  guest_phone: string;
  guest_email: string | null;
  guest_notes: string | null;
  locale: Locale;
  nightly_breakdown_json: string;
  average_nightly_rate: number;
  estimated_total: number;
  status: BookingStatus;
  deposit_amount: number;
  deposit_currency: Currency | null;
  deposit_verified: number | boolean;
  deposit_verified_at: string | null;
  remaining_amount?: number;
  payment_reference?: string | null;
  transfer_receipt_url?: string | null;
  assigned_staff_id: string | null;
  assigned_staff_name?: string | null;
  internal_notes: string | null;
  whatsapp_sent_at: string | null;
  created_at: string;
  updated_at: string;
}

function mapBookingRow(r: BookingRow): BookingRequest {
  return {
    id: r.id,
    referenceCode: r.reference_code,
    nationalityCategory: r.nationality_category,
    currency: r.currency,
    arrivalDate: r.arrival_date,
    departureDate: r.departure_date,
    nights: Number(r.nights),
    adults: Number(r.adults),
    children: Number(r.children),
    coupleSharedBed: Boolean(r.couple_shared_bed),
    roomsCount: Number(r.rooms_count),
    roomTypeId: r.room_type_id,
    roomNameSnapshot: r.room_name_snapshot,
    guestName: r.guest_name,
    guestPhone: r.guest_phone,
    guestEmail: r.guest_email,
    guestNotes: r.guest_notes,
    locale: r.locale,
    nightlyBreakdown: parseJson<NightlyRateItem[]>(r.nightly_breakdown_json, []),
    averageNightlyRate: Number(r.average_nightly_rate),
    estimatedTotal: Number(r.estimated_total),
    status: r.status,
    depositAmount: Number(r.deposit_amount ?? 0),
    depositCurrency: r.deposit_currency,
    depositVerified: Boolean(r.deposit_verified),
    depositVerifiedAt: r.deposit_verified_at,
    remainingAmount:
      r.remaining_amount !== undefined
        ? Number(r.remaining_amount)
        : Math.max(0, Number(r.estimated_total) - Number(r.deposit_amount ?? 0)),
    paymentReference: r.payment_reference ?? null,
    transferReceiptUrl: r.transfer_receipt_url ?? null,
    assignedStaffId: r.assigned_staff_id,
    assignedStaffName: r.assigned_staff_name ?? null,
    internalNotes: r.internal_notes,
    whatsappSentAt: r.whatsapp_sent_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function createBookingRequest(input: {
  nationalityCategory: NationalityCategory;
  arrivalDate: string;
  departureDate: string;
  adults: number;
  children: number;
  coupleSharedBed?: boolean;
  roomsCount: number;
  roomTypeId: string;
  guestName: string;
  guestPhone: string;
  guestEmail?: string | null;
  guestNotes?: string | null;
  locale: Locale;
}): Promise<{ booking: BookingRequest; whatsappUrl: string; whatsappMessage: string }> {
  const room = await getRoomById(input.roomTypeId);
  if (!room || !room.isActive) {
    throw new Error("Selected room type is not available");
  }

  if (input.roomsCount > room.physicalInventory) {
    throw new Error(
      `Only ${room.physicalInventory} unit(s) of ${pickLocalized(room.names, "en")} exist in the hotel.`
    );
  }

  const totalGuests = input.adults + input.children;
  if (totalGuests > room.maxOccupancy * input.roomsCount) {
    throw new Error(
      `Guest count (${totalGuests}) exceeds maximum capacity (${room.maxOccupancy * input.roomsCount}) for ${input.roomsCount} room(s)`
    );
  }

  // Single Room married-couple rule enforcement
  const coupleSharedBed = Boolean(input.coupleSharedBed);
  if (room.allowCoupleSharedBed && totalGuests > input.roomsCount) {
    if (input.children > 0) {
      throw new Error(
        "Single Room does not allow more than 2 adults sharing one bed."
      );
    }
    if (!coupleSharedBed) {
      throw new Error(
        "Single Room accommodates 2 guests only as a married couple sharing one bed. Two non-couple guests cannot book a Single Room."
      );
    }
  }

  const [seasons, allRooms] = await Promise.all([
    listPricingSeasons(true),
    isLargeBedRoom(room) ? listRooms(false) : Promise.resolve([]),
  ]);
  const doubleRoom =
    allRooms.find((r) => r.id === "room_double" || r.slug === "double-room") ?? null;
  // Authoritative server-side pricing calculation (never trusts browser prices)
  const calc = calculateStayPrice({
    room,
    doubleRoom,
    seasons,
    nationality: input.nationalityCategory,
    arrivalDate: input.arrivalDate,
    departureDate: input.departureDate,
    roomsCount: input.roomsCount,
    guestsCount: totalGuests,
  });

  const db = await getDb();
  const id = `bk_${crypto.randomUUID().slice(0, 10)}`;
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(2).toString("hex").toUpperCase();
  const referenceCode = `KHA-${year}-${suffix}`;
  const roomNameSnapshot = pickLocalized(room.names, "en", room.slug);

  // Verify room availability atomically before accepting booking request
  await db.transaction(async (tx) => {
    const availability = await computeRoomAvailabilityInTx(
      tx,
      room.id,
      calc.arrivalDate,
      calc.departureDate
    );
    if (availability.minAvailable < input.roomsCount) {
      throw new Error(
        `Insufficient room availability: only ${availability.minAvailable} room(s) available for ${calc.arrivalDate} to ${calc.departureDate}.`
      );
    }

    // Exclusive 1-unit suites (e.g. Seven Persons Suite) must also reject overlapping active requests
    if (room.physicalInventory === 1) {
      const overlapping = await tx.queryOne<{ id: string }>(
        `SELECT id FROM booking_requests
         WHERE room_type_id = $1
           AND status NOT IN ('cancelled', 'completed')
           AND arrival_date < $2
           AND departure_date > $3
         LIMIT 1`,
        [room.id, calc.departureDate, calc.arrivalDate]
      );
      if (overlapping) {
        throw new Error(
          `${roomNameSnapshot} has only 1 unit and already has an overlapping booking/request for ${calc.arrivalDate} to ${calc.departureDate}.`
        );
      }
    }

    // IMPORTANT: Status is ALWAYS 'new_request'. Pending requests NEVER auto-confirm.
    await tx.execute(
      `INSERT INTO booking_requests (
        id, reference_code, nationality_category, currency, arrival_date, departure_date,
        nights, adults, children, couple_shared_bed, rooms_count, room_type_id, room_name_snapshot,
        guest_name, guest_phone, guest_email, guest_notes, locale,
        nightly_breakdown_json, average_nightly_rate, estimated_total, status, whatsapp_sent_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'new_request',CURRENT_TIMESTAMP
      )`,
      [
        id,
        referenceCode,
        calc.nationality,
        calc.currency,
        calc.arrivalDate,
        calc.departureDate,
        calc.nights,
        input.adults,
        input.children,
        coupleSharedBed ? 1 : 0,
        input.roomsCount,
        room.id,
        roomNameSnapshot,
        input.guestName.trim(),
        input.guestPhone.trim(),
        input.guestEmail?.trim() || null,
        input.guestNotes?.trim() || null,
        input.locale,
        JSON.stringify(calc.nightlyRates),
        calc.averageNightlyRate,
        calc.estimatedTotal,
      ]
    );
  });

  const created = await getBookingById(id);
  if (!created) {
    throw new Error("Failed to read created booking request");
  }

  const whatsappMessage = buildBookingWhatsAppMessage({
    referenceCode: created.referenceCode,
    guestName: created.guestName,
    nationality: created.nationalityCategory,
    arrivalDate: created.arrivalDate,
    departureDate: created.departureDate,
    nights: created.nights,
    adults: created.adults,
    children: created.children,
    coupleSharedBed,
    roomTypeName: pickLocalized(room.names, input.locale, roomNameSnapshot),
    roomsCount: created.roomsCount,
    averageNightlyRate: created.averageNightlyRate,
    estimatedTotal: created.estimatedTotal,
    currency: created.currency,
    notes: created.guestNotes,
  });

  return {
    booking: created,
    whatsappMessage,
    whatsappUrl: buildWhatsAppUrl(whatsappMessage),
  };
}

export async function getBookingById(id: string): Promise<BookingRequest | null> {
  const db = await getDb();
  const row = await db.queryOne<BookingRow>(
    `SELECT b.*, u.full_name as assigned_staff_name
     FROM booking_requests b
     LEFT JOIN users u ON u.id = b.assigned_staff_id
     WHERE b.id = $1`,
    [id]
  );
  return row ? mapBookingRow(row) : null;
}

export async function listBookings(filters?: {
  status?: BookingStatus | "all";
  search?: string;
}): Promise<BookingRequest[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: (string | number)[] = [];

  if (filters?.status && filters.status !== "all") {
    params.push(filters.status);
    conditions.push(`b.status = $${params.length}`);
  }
  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    params.push(q);
    const p = `$${params.length}`;
    conditions.push(
      `(LOWER(b.guest_name) LIKE ${p} OR LOWER(b.reference_code) LIKE ${p} OR LOWER(b.guest_phone) LIKE ${p})`
    );
  }

  const whereSql =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await db.query<BookingRow>(
    `SELECT b.*, u.full_name as assigned_staff_name
     FROM booking_requests b
     LEFT JOIN users u ON u.id = b.assigned_staff_id
     ${whereSql}
     ORDER BY b.created_at DESC`,
    params
  );

  return rows.map(mapBookingRow);
}

export async function updateBookingByStaff(
  bookingId: string,
  staff: StaffUser,
  updates: {
    status?: BookingStatus;
    depositAmount?: number;
    depositVerified?: boolean;
    paymentReference?: string | null;
    transferReceiptUrl?: string | null;
    internalNotes?: string | null;
    arrivalDate?: string;
    departureDate?: string;
    roomsCount?: number;
  }
): Promise<BookingRequest> {
  const db = await getDb();

  await db.transaction(async (tx) => {
    const current = await tx.queryOne<BookingRow>(
      "SELECT * FROM booking_requests WHERE id = $1",
      [bookingId]
    );
    if (!current) {
      throw new Error("Booking request not found");
    }

    const nextStatus = updates.status ?? current.status;
    const nextArrival = updates.arrivalDate ?? current.arrival_date;
    const nextDeparture = updates.departureDate ?? current.departure_date;
    const nextRoomsCount = updates.roomsCount ?? Number(current.rooms_count);
    const nextDepositAmount =
      updates.depositAmount !== undefined
        ? updates.depositAmount
        : Number(current.deposit_amount ?? 0);
    const nextDepositVerified =
      updates.depositVerified !== undefined
        ? updates.depositVerified
        : Boolean(current.deposit_verified);

    // Prevent confirming or checking-in without verified deposit or available physical inventory
    if (nextStatus === "confirmed" || nextStatus === "checked_in") {
      if (!nextDepositVerified) {
        throw new Error(
          "Reservation cannot be confirmed until deposit receipt is verified by staff."
        );
      }
      const availability = await computeRoomAvailabilityInTx(
        tx,
        current.room_type_id,
        nextArrival,
        nextDeparture,
        current.id
      );
      if (availability.minAvailable < nextRoomsCount) {
        throw new Error(
          `Overbooking prevented: only ${availability.minAvailable} room(s) available for ${nextArrival} to ${nextDeparture}.`
        );
      }
    }

    // Confirmed rate snapshot stays locked once confirmed/checked_in unless dates/rooms changed while still unconfirmed
    let nextEstimatedTotal = Number(current.estimated_total);
    let nextNights = Number(current.nights);
    let nextAvg = Number(current.average_nightly_rate);
    let nextBreakdown = current.nightly_breakdown_json;
    const datesChanged =
      nextArrival !== current.arrival_date ||
      nextDeparture !== current.departure_date ||
      nextRoomsCount !== Number(current.rooms_count);

    if (
      datesChanged &&
      current.status !== "confirmed" &&
      current.status !== "checked_in"
    ) {
      const room = await getRoomById(current.room_type_id);
      if (room) {
        const seasons = await listPricingSeasons(true);
        const calc = calculateStayPrice({
          room,
          seasons,
          nationality: current.nationality_category,
          arrivalDate: nextArrival,
          departureDate: nextDeparture,
          roomsCount: nextRoomsCount,
        });
        nextEstimatedTotal = calc.estimatedTotal;
        nextNights = calc.nights;
        nextAvg = calc.averageNightlyRate;
        nextBreakdown = JSON.stringify(calc.nightlyRates);
      }
    }

    const nextRemaining = Math.max(
      0,
      Number((nextEstimatedTotal - nextDepositAmount).toFixed(2))
    );

    const verifiedAt =
      nextDepositVerified && !current.deposit_verified
        ? new Date().toISOString()
        : nextDepositVerified
          ? current.deposit_verified_at
          : null;

    await tx.execute(
      `UPDATE booking_requests
       SET status = $1,
           deposit_amount = $2,
           deposit_currency = $3,
           deposit_verified = $4,
           deposit_verified_at = $5,
           remaining_amount = $6,
           payment_reference = $7,
           transfer_receipt_url = $8,
           arrival_date = $9,
           departure_date = $10,
           nights = $11,
           rooms_count = $12,
           average_nightly_rate = $13,
           estimated_total = $14,
           nightly_breakdown_json = $15,
           assigned_staff_id = $16,
           internal_notes = $17,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $18`,
      [
        nextStatus,
        nextDepositAmount,
        current.currency,
        nextDepositVerified ? 1 : 0,
        verifiedAt,
        nextRemaining,
        updates.paymentReference !== undefined
          ? updates.paymentReference
          : (current.payment_reference ?? null),
        updates.transferReceiptUrl !== undefined
          ? updates.transferReceiptUrl
          : (current.transfer_receipt_url ?? null),
        nextArrival,
        nextDeparture,
        nextNights,
        nextRoomsCount,
        nextAvg,
        nextEstimatedTotal,
        nextBreakdown,
        staff.id,
        updates.internalNotes !== undefined
          ? updates.internalNotes
          : current.internal_notes,
        bookingId,
      ]
    );

    await recordAuditLog(tx, staff, "booking.update", "booking_request", bookingId, {
      previousStatus: current.status,
      nextStatus,
      depositAmount: nextDepositAmount,
      remainingAmount: nextRemaining,
      depositVerified: nextDepositVerified,
    });
  });

  const updated = await getBookingById(bookingId);
  if (!updated) throw new Error("Booking not found after update");
  return updated;
}
