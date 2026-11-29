import { z } from "zod";
import {
  createTourBookingRequest,
  listTourBookingRequests,
  updateTourRequestStatus,
} from "@/features/tours/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";

const createReqSchema = z.object({
  requestType: z.enum(["sightseeing", "transfer"]),
  tourId: z.string().nullable().optional(),
  tourTitleSnapshot: z.string().min(2).max(200),
  linkedBookingRef: z.string().max(40).nullable().optional(),
  guestName: z.string().min(2).max(120),
  guestPhone: z.string().min(6).max(40),
  guestEmail: z.string().email().nullable().optional().or(z.literal("")),
  serviceDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  guestsCount: z.number().int().min(1).max(60),
  isPrivate: z.boolean().default(false),
  pickupLocation: z.string().max(200).nullable().optional(),
  destination: z.string().max(200).nullable().optional(),
  vehicleType: z.string().max(80).nullable().optional(),
  notes: z.string().max(1000).nullable().optional(),
});

export async function GET() {
  try {
    await requireStaffPermission("tours:manage");
    const requests = await listTourBookingRequests();
    return jsonOk({ requests });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`tour_req:${ip}`, 20, 60_000 * 10);
    if (!rl.allowed) {
      return jsonError(new Error("Too many requests. Please try again shortly."), 429);
    }
    const body = createReqSchema.parse(await request.json());
    const result = await createTourBookingRequest(body);
    return jsonOk(result, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaffPermission("tours:manage");
    const body = z
      .object({
        id: z.string().min(1),
        status: z.enum(["pending", "confirmed", "completed", "cancelled"]),
      })
      .parse(await request.json());
    await updateTourRequestStatus(body.id, body.status);
    const db = await getDb();
    await recordAuditLog(db, staff, "tour_request.update", "tour_request", body.id, {
      status: body.status,
    });
    return jsonOk({ updated: true });
  } catch (err) {
    return jsonError(err);
  }
}
