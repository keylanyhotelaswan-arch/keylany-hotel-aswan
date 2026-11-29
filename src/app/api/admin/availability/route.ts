import { z } from "zod";
import {
  createInventoryBlock,
  deleteInventoryBlock,
  getRoomAvailabilityRange,
  listInventoryBlocks,
} from "@/features/availability/service";
import { listRooms } from "@/features/rooms/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

const blockSchema = z.object({
  roomTypeId: z.string().min(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  blockedRooms: z.number().int().min(1).max(100),
  reason: z.string().min(2).max(200),
});

export async function GET(request: Request) {
  try {
    await requireStaffPermission("inventory:view");
    const url = new URL(request.url);
    const today = new Date().toISOString().slice(0, 10);
    const defaultEnd = new Date(Date.now() + 14 * 86_400_000)
      .toISOString()
      .slice(0, 10);
    const startDate = url.searchParams.get("startDate") || today;
    const endDate = url.searchParams.get("endDate") || defaultEnd;

    const rooms = await listRooms(false);
    const blocks = await listInventoryBlocks();
    const matrix = await Promise.all(
      rooms.map(async (r) => ({
        roomTypeId: r.id,
        roomName: r.names.en,
        physicalInventory: r.physicalInventory,
        availability: await getRoomAvailabilityRange(r.id, startDate, endDate),
      }))
    );

    return jsonOk({ startDate, endDate, matrix, blocks });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("inventory:manage");
    const input = blockSchema.parse(await request.json());
    const id = await createInventoryBlock({
      ...input,
      createdBy: staff.id,
    });
    const db = await getDb();
    await recordAuditLog(db, staff, "inventory_block.create", "room_inventory_block", id, input);
    return jsonOk({ id }, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("inventory:manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError(new Error("Missing block id"));
    await deleteInventoryBlock(id);
    const db = await getDb();
    await recordAuditLog(db, staff, "inventory_block.delete", "room_inventory_block", id);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
