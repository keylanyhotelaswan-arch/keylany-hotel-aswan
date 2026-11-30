import { z } from "zod";
import { getHotelProfile, saveHotelProfile } from "@/features/admin/content-service";
import {
  deleteAttraction,
  listAttractions,
  saveAttraction,
} from "@/features/attractions/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

const localizedTextSchema = z.object({
  ar: z.string().min(1),
  en: z.string().min(1),
  it: z.string().optional().default(""),
  es: z.string().optional().default(""),
  fr: z.string().optional().default(""),
  de: z.string().optional().default(""),
  ru: z.string().optional().default(""),
  zh: z.string().optional().default(""),
  ja: z.string().optional().default(""),
});

const optionalLocalizedTextSchema = z
  .object({
    ar: z.string().default(""),
    en: z.string().default(""),
    it: z.string().optional().default(""),
    es: z.string().optional().default(""),
    fr: z.string().optional().default(""),
    de: z.string().optional().default(""),
    ru: z.string().optional().default(""),
    zh: z.string().optional().default(""),
    ja: z.string().optional().default(""),
  })
  .nullable()
  .optional();

const attractionSchema = z.object({
  id: z.string().optional(),
  slug: z.string().min(2).regex(/^[a-z0-9-]+$/),
  category: z.enum([
    "monuments",
    "islands_nature",
    "nubian_heritage",
    "markets_leisure",
    "transport",
  ]),
  showInNearby: z.boolean().default(false),
  showInAttractions: z.boolean().default(true),
  names: localizedTextSchema,
  shortDescriptions: localizedTextSchema,
  descriptions: localizedTextSchema,
  altTexts: localizedTextSchema,
  distanceLabel: z.string().min(1).max(60),
  distanceKm: z.number().min(0).max(1000),
  isIndicative: z.boolean().default(true),
  walkTime: optionalLocalizedTextSchema,
  driveTime: optionalLocalizedTextSchema,
  transportMode: localizedTextSchema,
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  mapsUrl: z.string().url(),
  imageUrl: z.string().min(1),
  gallery: z.array(z.string()).optional(),
  linkedTourSlugs: z.array(z.string()).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(10),
});

export async function GET() {
  try {
    const [attractions, profile] = await Promise.all([
      listAttractions(),
      getHotelProfile(),
    ]);
    return jsonOk({ attractions, profile });
  } catch (err) {
    return jsonError(err, 500);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("content:manage");
    const input = attractionSchema.parse(await request.json());
    const id = await saveAttraction(input);
    const db = await getDb();
    await recordAuditLog(
      db,
      staff,
      input.id ? "attraction.update" : "attraction.create",
      "aswan_attraction",
      id,
      { slug: input.slug, category: input.category }
    );
    return jsonOk({ id }, input.id ? 200 : 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PUT(request: Request) {
  try {
    const staff = await requireStaffPermission("settings:manage");
    const body = z
      .object({
        mapsUrl: z.string().url(),
        latitude: z.number().min(-90).max(90).optional(),
        longitude: z.number().min(-180).max(180).optional(),
        addressAr: z.string().min(4).optional(),
        addressEn: z.string().min(4).optional(),
      })
      .parse(await request.json());

    const current = await getHotelProfile();
    await saveHotelProfile(
      {
        ...current,
        mapsUrl: body.mapsUrl,
        latitude: body.latitude ?? current.latitude,
        longitude: body.longitude ?? current.longitude,
        addressAr: body.addressAr ?? current.addressAr,
        addressEn: body.addressEn ?? current.addressEn,
      },
      staff.id
    );
    const db = await getDb();
    await recordAuditLog(db, staff, "hotel_location.update", "site_settings", "hotel_profile");
    return jsonOk({ updated: true });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("content:manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError(new Error("Missing attraction id"));
    await deleteAttraction(id);
    const db = await getDb();
    await recordAuditLog(db, staff, "attraction.delete", "aswan_attraction", id);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
