import { z } from "zod";
import {
  createOrUpdateSeason,
  deleteSeason,
  listPricingHistory,
  listPricingSeasons,
} from "@/features/pricing/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

const seasonSchema = z
  .object({
    id: z.string().optional(),
    name: z.string().min(2).max(120),
    names: z
      .object({
        ar: z.string().optional(),
        en: z.string().optional(),
        de: z.string().optional(),
        fr: z.string().optional(),
        zh: z.string().optional(),
      })
      .optional(),
    startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    priority: z.number().int().min(1).max(1000).default(10),
    isActive: z.boolean().default(true),
    notes: z.string().max(500).nullable().optional(),
    prices: z.array(
      z.object({
        roomTypeId: z.string().min(1),
        priceEgp: z.number().positive(),
        priceUsd: z.number().positive(),
      })
    ),
  })
  .refine((v) => v.endDate >= v.startDate, {
    message: "Season endDate must be on or after startDate",
  });

export async function GET() {
  try {
    await requireStaffPermission("pricing:view");
    const [seasons, history] = await Promise.all([
      listPricingSeasons(false),
      listPricingHistory(25),
    ]);
    return jsonOk({ seasons, history });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("pricing:manage");
    const input = seasonSchema.parse(await request.json());
    const id = await createOrUpdateSeason({ ...input, changedBy: staff.id });
    const db = await getDb();
    await recordAuditLog(
      db,
      staff,
      input.id ? "season.update" : "season.create",
      "pricing_season",
      id,
      { name: input.name, startDate: input.startDate, endDate: input.endDate }
    );
    return jsonOk({ id }, input.id ? 200 : 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("pricing:manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError(new Error("Missing season id"));
    await deleteSeason(id);
    const db = await getDb();
    await recordAuditLog(db, staff, "season.delete", "pricing_season", id);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
