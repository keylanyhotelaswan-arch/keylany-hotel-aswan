import { z } from "zod";
import { createBookingRequest, listBookings } from "@/features/booking/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { BookingStatus } from "@/types/hotel";

const createSchema = z.object({
  nationalityCategory: z.enum(["egyptian", "international"]),
  arrivalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  adults: z.number().int().min(1).max(40),
  children: z.number().int().min(0).max(20).default(0),
  coupleSharedBed: z.boolean().optional().default(false),
  roomsCount: z.number().int().min(1).max(20).default(1),
  roomTypeId: z.string().min(1),
  guestName: z.string().min(2).max(120),
  guestPhone: z.string().min(6).max(40),
  guestEmail: z.string().email().optional().or(z.literal("")),
  guestNotes: z.string().max(1000).optional(),
  locale: z.enum(["ar", "en", "it", "es", "fr", "de", "ru", "zh", "ja"]).default("en"),
});

export async function GET(request: Request) {
  try {
    await requireStaffPermission("bookings:view");
    const url = new URL(request.url);
    const status = (url.searchParams.get("status") || "all") as BookingStatus | "all";
    const search = url.searchParams.get("search") || "";
    const bookings = await listBookings({ status, search });
    return jsonOk({ bookings });
  } catch (err) {
    return jsonError(err, 500);
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`booking:${ip}`, 20, 60_000 * 10);
    if (!rl.allowed) {
      return jsonError(
        new Error("Too many booking requests submitted recently. Please wait a few minutes."),
        429
      );
    }

    const body = createSchema.parse(await request.json());
    const result = await createBookingRequest({
      ...body,
      guestEmail: body.guestEmail || null,
      guestNotes: body.guestNotes || null,
    });
    return jsonOk(result, 201);
  } catch (err) {
    return jsonError(err);
  }
}
