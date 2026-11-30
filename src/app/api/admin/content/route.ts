import { z } from "zod";
import {
  deleteFaq,
  getHotelProfile,
  listFaqs,
  saveFaq,
  saveHotelProfile,
} from "@/features/admin/content-service";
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

export async function GET() {
  try {
    const [profile, faqs] = await Promise.all([
      getHotelProfile(),
      listFaqs(false),
    ]);
    return jsonOk({ profile, faqs });
  } catch (err) {
    return jsonError(err, 500);
  }
}

export async function PUT(request: Request) {
  try {
    const staff = await requireStaffPermission("settings:manage");
    const body = z
      .object({
        name: z.string().min(2),
        arabicName: z.string().min(2),
        phone: z.string().min(6),
        whatsappNumber: z.string().min(6),
        whatsappUrl: z.string().url(),
        mapsUrl: z.string().url(),
        latitude: z.number().min(-90).max(90).optional(),
        longitude: z.number().min(-180).max(180).optional(),
        addressEn: z.string().min(5),
        addressAr: z.string().min(5),
        checkIn: z.string().min(2),
        checkOut: z.string().min(2),
        email: z.string().email(),
        promotionActive: z.boolean().optional(),
        promotionBanner: locSchema.optional(),
        facebookUrl: z.string().optional(),
        instagramUrl: z.string().optional(),
        tiktokUrl: z.string().optional(),
        bookingComUrl: z.string().optional(),
        landline: z.string().optional(),
      })
      .parse(await request.json());

    const current = await getHotelProfile();
    await saveHotelProfile({ ...current, ...body }, staff.id);
    const db = await getDb();
    await recordAuditLog(db, staff, "settings.update", "site_settings", "hotel_profile");
    return jsonOk({ updated: true });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("content:manage");
    const body = z
      .object({
        id: z.string().optional(),
        questions: locSchema,
        answers: locSchema,
        isActive: z.boolean().default(true),
        sortOrder: z.number().int().min(0).default(10),
      })
      .parse(await request.json());

    const id = await saveFaq(body);
    const db = await getDb();
    await recordAuditLog(
      db,
      staff,
      body.id ? "faq.update" : "faq.create",
      "faq",
      id
    );
    return jsonOk({ id }, body.id ? 200 : 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("content:manage");
    const id = new URL(request.url).searchParams.get("faqId");
    if (!id) return jsonError(new Error("Missing faqId"));
    await deleteFaq(id);
    const db = await getDb();
    await recordAuditLog(db, staff, "faq.delete", "faq", id);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
