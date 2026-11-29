import crypto from "node:crypto";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { getDb } from "@/lib/db";
import type {
  Currency,
  LocalizedText,
  TourBookingRequest,
  TourItem,
} from "@/types/hotel";

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface TourRow {
  id: string;
  slug: string;
  category: "sightseeing" | "transfer";
  titles_json: string;
  descriptions_json: string;
  notes_json: string;
  price: number;
  private_price?: number | null;
  currency: Currency;
  pricing_unit_json: string;
  duration_json?: string | null;
  departure_time?: string | null;
  max_guests?: number | null;
  available_seats?: number | null;
  includes_json?: string | null;
  excludes_json?: string | null;
  image_url: string;
  is_active: number | boolean;
  sort_order: number;
}

const EMPTY_LOC: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };

function mapTourRow(r: TourRow): TourItem {
  return {
    id: r.id,
    slug: r.slug,
    category: r.category,
    titles: parseJson<LocalizedText>(r.titles_json, EMPTY_LOC),
    descriptions: parseJson<LocalizedText>(r.descriptions_json, EMPTY_LOC),
    notes: parseJson<LocalizedText>(r.notes_json, EMPTY_LOC),
    price: Number(r.price),
    privatePrice:
      r.private_price !== null && r.private_price !== undefined
        ? Number(r.private_price)
        : null,
    currency: r.currency,
    pricingUnit: parseJson<LocalizedText>(r.pricing_unit_json, EMPTY_LOC),
    duration: r.duration_json
      ? parseJson<LocalizedText>(r.duration_json, EMPTY_LOC)
      : undefined,
    departureTime: r.departure_time ?? null,
    maxGuests: Number(r.max_guests ?? 12),
    availableSeats: Number(r.available_seats ?? 12),
    includes: r.includes_json
      ? parseJson<LocalizedText>(r.includes_json, EMPTY_LOC)
      : undefined,
    excludes: r.excludes_json
      ? parseJson<LocalizedText>(r.excludes_json, EMPTY_LOC)
      : undefined,
    imageUrl: r.image_url,
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order),
  };
}

export async function listTours(activeOnly = false): Promise<TourItem[]> {
  const db = await getDb();
  const rows = await db.query<TourRow>(
    `SELECT * FROM tours ${activeOnly ? "WHERE is_active = 1" : ""} ORDER BY sort_order ASC, id ASC`
  );
  return rows.map(mapTourRow);
}

export async function getTourBySlug(slug: string): Promise<TourItem | null> {
  const db = await getDb();
  const row = await db.queryOne<TourRow>(
    "SELECT * FROM tours WHERE slug = $1",
    [slug]
  );
  return row ? mapTourRow(row) : null;
}

export async function saveTour(input: {
  id?: string;
  slug: string;
  category: "sightseeing" | "transfer";
  titles: LocalizedText;
  descriptions: LocalizedText;
  notes: LocalizedText;
  price: number;
  privatePrice?: number | null;
  currency: Currency;
  pricingUnit: LocalizedText;
  duration?: LocalizedText;
  departureTime?: string | null;
  maxGuests?: number;
  availableSeats?: number;
  includes?: LocalizedText;
  excludes?: LocalizedText;
  imageUrl: string;
  isActive: boolean;
  sortOrder: number;
}): Promise<string> {
  const db = await getDb();
  const id = input.id || `tour_${crypto.randomUUID().slice(0, 8)}`;

  if (input.id) {
    await db.execute(
      `UPDATE tours
       SET slug = $1, category = $2, titles_json = $3, descriptions_json = $4,
           notes_json = $5, price = $6, private_price = $7, currency = $8,
           pricing_unit_json = $9, duration_json = $10, departure_time = $11,
           max_guests = $12, available_seats = $13, includes_json = $14,
           excludes_json = $15, image_url = $16, is_active = $17,
           sort_order = $18, updated_at = CURRENT_TIMESTAMP
       WHERE id = $19`,
      [
        input.slug,
        input.category,
        JSON.stringify(input.titles),
        JSON.stringify(input.descriptions),
        JSON.stringify(input.notes),
        input.price,
        input.privatePrice ?? null,
        input.currency,
        JSON.stringify(input.pricingUnit),
        input.duration ? JSON.stringify(input.duration) : null,
        input.departureTime ?? null,
        input.maxGuests ?? 12,
        input.availableSeats ?? 12,
        input.includes ? JSON.stringify(input.includes) : null,
        input.excludes ? JSON.stringify(input.excludes) : null,
        input.imageUrl,
        input.isActive ? 1 : 0,
        input.sortOrder,
        id,
      ]
    );
  } else {
    await db.execute(
      `INSERT INTO tours (
        id, slug, category, titles_json, descriptions_json, notes_json,
        price, private_price, currency, pricing_unit_json, duration_json,
        departure_time, max_guests, available_seats, includes_json,
        excludes_json, image_url, is_active, sort_order
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)`,
      [
        id,
        input.slug,
        input.category,
        JSON.stringify(input.titles),
        JSON.stringify(input.descriptions),
        JSON.stringify(input.notes),
        input.price,
        input.privatePrice ?? null,
        input.currency,
        JSON.stringify(input.pricingUnit),
        input.duration ? JSON.stringify(input.duration) : null,
        input.departureTime ?? null,
        input.maxGuests ?? 12,
        input.availableSeats ?? 12,
        input.includes ? JSON.stringify(input.includes) : null,
        input.excludes ? JSON.stringify(input.excludes) : null,
        input.imageUrl,
        input.isActive ? 1 : 0,
        input.sortOrder,
      ]
    );
  }
  return id;
}

export async function deleteTour(tourId: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM tours WHERE id = $1", [tourId]);
}

interface TourReqRow {
  id: string;
  reference_code: string;
  request_type: "sightseeing" | "transfer";
  tour_id: string | null;
  tour_title_snapshot: string;
  linked_booking_ref: string | null;
  guest_name: string;
  guest_phone: string;
  guest_email: string | null;
  service_date: string;
  guests_count: number;
  is_private: number | boolean;
  pickup_location: string | null;
  destination: string | null;
  vehicle_type: string | null;
  estimated_total: number;
  currency: Currency;
  status: TourBookingRequest["status"];
  notes: string | null;
  created_at: string;
}

function mapTourReqRow(r: TourReqRow): TourBookingRequest {
  return {
    id: r.id,
    referenceCode: r.reference_code,
    requestType: r.request_type,
    tourId: r.tour_id,
    tourTitleSnapshot: r.tour_title_snapshot,
    linkedBookingRef: r.linked_booking_ref,
    guestName: r.guest_name,
    guestPhone: r.guest_phone,
    guestEmail: r.guest_email,
    serviceDate: r.service_date,
    guestsCount: Number(r.guests_count),
    isPrivate: Boolean(r.is_private),
    pickupLocation: r.pickup_location,
    destination: r.destination,
    vehicleType: r.vehicle_type,
    estimatedTotal: Number(r.estimated_total),
    currency: r.currency,
    status: r.status,
    notes: r.notes,
    createdAt: r.created_at,
  };
}

export async function listTourBookingRequests(): Promise<TourBookingRequest[]> {
  const db = await getDb();
  const rows = await db.query<TourReqRow>(
    "SELECT * FROM tour_booking_requests ORDER BY created_at DESC"
  );
  return rows.map(mapTourReqRow);
}

export async function createTourBookingRequest(input: {
  requestType: "sightseeing" | "transfer";
  tourId?: string | null;
  tourTitleSnapshot: string;
  linkedBookingRef?: string | null;
  guestName: string;
  guestPhone: string;
  guestEmail?: string | null;
  serviceDate: string;
  guestsCount: number;
  isPrivate: boolean;
  pickupLocation?: string | null;
  destination?: string | null;
  vehicleType?: string | null;
  notes?: string | null;
}): Promise<{
  request: TourBookingRequest;
  whatsappUrl: string;
  whatsappMessage: string;
}> {
  const db = await getDb();
  let estimatedTotal = 0;
  let currency: Currency = "USD";
  let titleSnapshot = input.tourTitleSnapshot.trim();

  if (input.tourId) {
    const tourRow = await db.queryOne<TourRow>(
      "SELECT * FROM tours WHERE id = $1",
      [input.tourId]
    );
    if (!tourRow || !Boolean(tourRow.is_active)) {
      throw new Error("Selected tour or transfer service is unavailable");
    }
    const tour = mapTourRow(tourRow);
    const maxAllowed = tour.maxGuests ?? 12;
    if (input.guestsCount > maxAllowed) {
      throw new Error(
        `Requested guests (${input.guestsCount}) exceed maximum limit (${maxAllowed}).`
      );
    }
    titleSnapshot = `${tour.titles.en} (${tour.titles.ar})`;
    currency = tour.currency;
    estimatedTotal = input.isPrivate
      ? Number(tour.privatePrice || tour.price)
      : Number((tour.price * input.guestsCount).toFixed(2));
  }

  const id = `treq_${crypto.randomUUID().slice(0, 8)}`;
  const refCode = `KHT-${new Date().getFullYear()}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;

  await db.execute(
    `INSERT INTO tour_booking_requests (
      id, reference_code, request_type, tour_id, tour_title_snapshot,
      linked_booking_ref, guest_name, guest_phone, guest_email,
      service_date, guests_count, is_private, pickup_location, destination,
      vehicle_type, estimated_total, currency, status, notes
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,'pending',$18)`,
    [
      id,
      refCode,
      input.requestType,
      input.tourId ?? null,
      titleSnapshot,
      input.linkedBookingRef?.trim() || null,
      input.guestName.trim(),
      input.guestPhone.trim(),
      input.guestEmail?.trim() || null,
      input.serviceDate,
      input.guestsCount,
      input.isPrivate ? 1 : 0,
      input.pickupLocation?.trim() || null,
      input.destination?.trim() || null,
      input.vehicleType?.trim() || null,
      estimatedTotal,
      currency,
      input.notes?.trim() || null,
    ]
  );

  const created = await db.queryOne<TourReqRow>(
    "SELECT * FROM tour_booking_requests WHERE id = $1",
    [id]
  );
  if (!created) throw new Error("Failed to save tour request");
  const mapped = mapTourReqRow(created);

  const waLines = [
    `Hotel: KEYLANY HOTEL ASWAN`,
    `Service Ref: ${refCode}`,
    `Type: ${input.requestType === "transfer" ? "Transfer Request" : "Sightseeing Tour"}`,
    `Service: ${titleSnapshot}`,
    `Date: ${input.serviceDate}`,
    `Guests: ${input.guestsCount}${input.isPrivate ? " (Private)" : ""}`,
    input.pickupLocation ? `Pickup: ${input.pickupLocation}` : null,
    input.destination ? `Destination: ${input.destination}` : null,
    input.vehicleType ? `Vehicle: ${input.vehicleType}` : null,
    input.linkedBookingRef ? `Room Booking Ref: ${input.linkedBookingRef}` : null,
    estimatedTotal > 0 ? `Estimated Total: ${estimatedTotal} ${currency}` : null,
    `Guest: ${input.guestName} (${input.guestPhone})`,
    input.notes ? `Notes: ${input.notes}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    request: mapped,
    whatsappMessage: waLines,
    whatsappUrl: buildWhatsAppUrl(waLines),
  };
}

export async function updateTourRequestStatus(
  id: string,
  status: TourBookingRequest["status"]
): Promise<void> {
  const db = await getDb();
  await db.execute(
    "UPDATE tour_booking_requests SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
    [status, id]
  );
}
