import { z } from "zod";
import { updateBookingByStaff } from "@/features/booking/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";
import { BOOKING_STATUSES } from "@/types/hotel";

const updateSchema = z.object({
  status: z.enum(BOOKING_STATUSES as [string, ...string[]]).optional(),
  depositAmount: z.number().min(0).max(1_000_000).optional(),
  depositVerified: z.boolean().optional(),
  paymentReference: z.string().max(120).nullable().optional(),
  transferReceiptUrl: z.string().max(500).nullable().optional(),
  arrivalDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  roomsCount: z.number().int().min(1).max(25).optional(),
  internalNotes: z.string().max(2000).nullable().optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const staff = await requireStaffPermission("bookings:manage");
    const { id } = await context.params;
    const body = updateSchema.parse(await request.json());

    if (
      body.depositVerified === true ||
      body.status === "confirmed" ||
      body.status === "checked_in"
    ) {
      await requireStaffPermission("bookings:confirm_deposit");
    }

    const updated = await updateBookingByStaff(id, staff, {
      status: body.status as (typeof BOOKING_STATUSES)[number] | undefined,
      depositAmount: body.depositAmount,
      depositVerified: body.depositVerified,
      paymentReference: body.paymentReference,
      transferReceiptUrl: body.transferReceiptUrl,
      arrivalDate: body.arrivalDate,
      departureDate: body.departureDate,
      roomsCount: body.roomsCount,
      internalNotes: body.internalNotes,
    });

    return jsonOk({ booking: updated });
  } catch (err) {
    return jsonError(err);
  }
}
