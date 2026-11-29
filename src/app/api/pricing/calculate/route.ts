import { z } from "zod";
import { getRoomAvailabilityRange } from "@/features/availability/service";
import { calculateStayPrice, isLargeBedRoom } from "@/features/pricing/calculator";
import { listPricingSeasons } from "@/features/pricing/service";
import { getRoomById, listRooms } from "@/features/rooms/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { getDb } from "@/lib/db";

const schema = z.object({
  roomTypeId: z.string().min(1),
  nationalityCategory: z.enum(["egyptian", "international"]),
  arrivalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  roomsCount: z.number().int().min(1).max(20).default(1),
  adults: z.number().int().min(1).max(40).optional().default(1),
  children: z.number().int().min(0).max(20).optional().default(0),
});

export async function POST(request: Request) {
  try {
    const input = schema.parse(await request.json());
    const room = await getRoomById(input.roomTypeId);
    if (!room || !room.isActive) {
      return jsonError(new Error("Selected room type is unavailable"), 404);
    }
    if (input.roomsCount > room.physicalInventory) {
      return jsonError(
        new Error(
          `Only ${room.physicalInventory} unit(s) of this room type exist in the hotel.`
        ),
        400
      );
    }
    const [seasons, allRooms] = await Promise.all([
      listPricingSeasons(true),
      isLargeBedRoom(room) ? listRooms(false) : Promise.resolve([]),
    ]);
    const doubleRoom =
      allRooms.find((r) => r.id === "room_double" || r.slug === "double-room") ?? null;
    const calculation = calculateStayPrice({
      room,
      doubleRoom,
      seasons,
      nationality: input.nationalityCategory,
      arrivalDate: input.arrivalDate,
      departureDate: input.departureDate,
      roomsCount: input.roomsCount,
      guestsCount: input.adults + input.children,
    });
    const avail = await getRoomAvailabilityRange(
      room.id,
      input.arrivalDate,
      input.departureDate
    );

    let effectiveAvailable = avail.minAvailable;
    if (room.physicalInventory === 1 && effectiveAvailable > 0) {
      const db = await getDb();
      const overlapping = await db.queryOne<{ id: string }>(
        `SELECT id FROM booking_requests
         WHERE room_type_id = $1
           AND status NOT IN ('cancelled', 'completed')
           AND arrival_date < $2
           AND departure_date > $3
         LIMIT 1`,
        [room.id, input.departureDate, input.arrivalDate]
      );
      if (overlapping) {
        effectiveAvailable = 0;
      }
    }

    return jsonOk({
      calculation,
      availability: {
        physicalInventory: avail.physicalInventory,
        minAvailable: effectiveAvailable,
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}
