import crypto from "node:crypto";
import { enumerateStayNights } from "@/features/pricing/calculator";
import { getDb, type DbAdapter } from "@/lib/db";
import type { RoomInventoryBlock } from "@/types/hotel";

export interface DateAvailabilityCell {
  date: string;
  physicalInventory: number;
  confirmedRooms: number;
  blockedRooms: number;
  availableRooms: number;
}

export interface RoomAvailabilitySummary {
  roomTypeId: string;
  physicalInventory: number;
  minAvailable: number;
  dates: DateAvailabilityCell[];
}

export async function computeRoomAvailabilityInTx(
  tx: DbAdapter,
  roomTypeId: string,
  arrivalDate: string,
  departureDate: string,
  excludeBookingId?: string
): Promise<RoomAvailabilitySummary> {
  const room = await tx.queryOne<{ physical_inventory: number }>(
    "SELECT physical_inventory FROM room_types WHERE id = $1",
    [roomTypeId]
  );
  if (!room) {
    throw new Error("Room type not found");
  }
  const physicalInventory = Number(room.physical_inventory);
  const nights = enumerateStayNights(arrivalDate, departureDate);

  const confirmedBookings = await tx.query<{
    id: string;
    arrival_date: string;
    departure_date: string;
    rooms_count: number;
  }>(
    `SELECT id, arrival_date, departure_date, rooms_count
     FROM booking_requests
     WHERE room_type_id = $1
       AND status IN ('confirmed', 'checked_in')
       AND arrival_date < $2
       AND departure_date > $3`,
    [roomTypeId, departureDate, arrivalDate]
  );

  const blocks = await tx.query<{
    start_date: string;
    end_date: string;
    blocked_rooms: number;
  }>(
    `SELECT start_date, end_date, blocked_rooms
     FROM room_inventory_blocks
     WHERE room_type_id = $1
       AND start_date < $2
       AND end_date > $3`,
    [roomTypeId, departureDate, arrivalDate]
  );

  const cells: DateAvailabilityCell[] = nights.map((date) => {
    const confirmedRooms = confirmedBookings
      .filter(
        (b) =>
          b.id !== excludeBookingId &&
          b.arrival_date <= date &&
          b.departure_date > date
      )
      .reduce((sum, b) => sum + Number(b.rooms_count), 0);

    const blockedRooms = blocks
      .filter((blk) => blk.start_date <= date && blk.end_date > date)
      .reduce((sum, blk) => sum + Number(blk.blocked_rooms), 0);

    const availableRooms = Math.max(
      0,
      physicalInventory - confirmedRooms - blockedRooms
    );

    return {
      date,
      physicalInventory,
      confirmedRooms,
      blockedRooms,
      availableRooms,
    };
  });

  const minAvailable =
    cells.length > 0
      ? Math.min(...cells.map((c) => c.availableRooms))
      : physicalInventory;

  return {
    roomTypeId,
    physicalInventory,
    minAvailable,
    dates: cells,
  };
}

export async function getRoomAvailabilityRange(
  roomTypeId: string,
  startDate: string,
  endDate: string
): Promise<RoomAvailabilitySummary> {
  const db = await getDb();
  return computeRoomAvailabilityInTx(db, roomTypeId, startDate, endDate);
}

export async function listInventoryBlocks(): Promise<RoomInventoryBlock[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    room_type_id: string;
    start_date: string;
    end_date: string;
    blocked_rooms: number;
    reason: string;
    created_by: string | null;
    created_at: string;
  }>("SELECT * FROM room_inventory_blocks ORDER BY start_date DESC");

  return rows.map((r) => ({
    id: r.id,
    roomTypeId: r.room_type_id,
    startDate: r.start_date,
    endDate: r.end_date,
    blockedRooms: Number(r.blocked_rooms),
    reason: r.reason,
    createdBy: r.created_by,
    createdAt: r.created_at,
  }));
}

export async function createInventoryBlock(input: {
  roomTypeId: string;
  startDate: string;
  endDate: string;
  blockedRooms: number;
  reason: string;
  createdBy: string;
}): Promise<string> {
  const db = await getDb();
  const id = `blk_${crypto.randomUUID().slice(0, 8)}`;

  await db.transaction(async (tx) => {
    const availability = await computeRoomAvailabilityInTx(
      tx,
      input.roomTypeId,
      input.startDate,
      input.endDate
    );
    if (input.blockedRooms > availability.minAvailable) {
      throw new Error(
        `Cannot block ${input.blockedRooms} room(s): only ${availability.minAvailable} available across selected dates.`
      );
    }

    await tx.execute(
      `INSERT INTO room_inventory_blocks (id, room_type_id, start_date, end_date, blocked_rooms, reason, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        id,
        input.roomTypeId,
        input.startDate,
        input.endDate,
        input.blockedRooms,
        input.reason,
        input.createdBy,
      ]
    );
  });

  return id;
}

export async function deleteInventoryBlock(blockId: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM room_inventory_blocks WHERE id = $1", [blockId]);
}
