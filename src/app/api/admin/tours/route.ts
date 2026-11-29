import { z } from "zod";
import {
  deleteTour,
  listTourBookingRequests,
  listTours,
  saveTour,
} from "@/features/tours/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

const locSchema = z.object({
  ar: z.string().min(1),
  en: z.string().min(1),
  de: z.string().default(""),
  fr: z.string().default(""),
  zh: z.string().default(""),
});

const optionalLocSchema = z
  .object({
    ar: z.string().default(""),
    en: z.string().default(""),
    de: z.string().default(""),
    fr: z.string().default(""),
    zh: z.string().default(""),
  })
  .optional();

const tourSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  category: z.enum(["sightseeing", "transfer"]),
  titles: locSchema,
  descriptions: locSchema,
  notes: locSchema,
  price: z.number().positive(),
  privatePrice: z.number().positive().nullable().optional(),
  currency: z.enum(["USD", "EGP"]).default("USD"),
  pricingUnit: locSchema,
  duration: optionalLocSchema,
  departureTime: z.string().max(40).nullable().optional(),
  maxGuests: z.number().int().min(1).max(100).optional(),
  availableSeats: z.number().int().min(0).max(100).optional(),
  includes: optionalLocSchema,
  excludes: optionalLocSchema,
  imageUrl: z.string().min(1).default("/images/tours/tour-placeholder.svg"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(10),
});

export async function GET(request: Request) {
  try {
    const includeRequests =
      new URL(request.url).searchParams.get("requests") === "true";
    const tours = await listTours(false);
    if (includeRequests) {
      await requireStaffPermission("tours:manage");
      const requests = await listTourBookingRequests();
      return jsonOk({ tours, requests });
    }
    return jsonOk({ tours });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("tours:manage");
    const input = tourSchema.parse(await request.json());
    const id = await saveTour(input);
    const db = await getDb();
    await recordAuditLog(
      db,
      staff,
      input.id ? "tour.update" : "tour.create",
      "tour",
      id,
      { slug: input.slug, price: input.price, currency: input.currency }
    );
    return jsonOk({ id }, input.id ? 200 : 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("tours:manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError(new Error("Missing tour id"));
    await deleteTour(id);
    const db = await getDb();
    await recordAuditLog(db, staff, "tour.delete", "tour", id);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
