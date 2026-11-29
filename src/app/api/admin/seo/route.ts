import { z } from "zod";
import {
  deleteGuestReview,
  deleteSeoRedirect,
  getAnalyticsSettings,
  listGuestReviews,
  listSeoOverrides,
  listSeoRedirects,
  runSeoAudit,
  saveAnalyticsSettings,
  saveGuestReview,
  saveSeoOverride,
  saveSeoRedirect,
} from "@/features/admin/seo-service";
import { listRooms } from "@/features/rooms/service";
import { listTours } from "@/features/tours/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

const locSchema = z.object({
  ar: z.string().default(""),
  en: z.string().default(""),
  de: z.string().default(""),
  fr: z.string().default(""),
  zh: z.string().default(""),
});

export async function GET() {
  try {
    await requireStaffPermission("seo:manage");
    const [overrides, redirects, reviews, analytics, audit, rooms, tours] =
      await Promise.all([
        listSeoOverrides(),
        listSeoRedirects(),
        listGuestReviews(false),
        getAnalyticsSettings(),
        runSeoAudit(),
        listRooms(true),
        listTours(true),
      ]);

    return jsonOk({
      overrides,
      redirects,
      reviews,
      analytics,
      audit,
      rooms: rooms.map((r) => ({ id: r.id, slug: r.slug, names: r.names })),
      tours: tours.map((t) => ({ id: t.id, slug: t.slug, titles: t.titles })),
    });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("seo:manage");
    const body = await request.json();
    const db = await getDb();

    if (body.action === "save_override") {
      const data = z
        .object({
          pageKey: z.string().min(1).max(200),
          canonicalUrl: z.string().max(300).nullable().optional(),
          robotsIndex: z.boolean().default(true),
          title: locSchema,
          description: locSchema,
          keywords: locSchema,
          ogImage: z.string().max(300).nullable().optional(),
        })
        .parse(body);
      await saveSeoOverride(data, staff.id);
      await recordAuditLog(db, staff, "seo.override.save", "seo", data.pageKey);
      return jsonOk({ saved: true });
    }

    if (body.action === "save_redirect") {
      const data = z
        .object({
          sourcePath: z.string().min(1).startsWith("/"),
          targetPath: z.string().min(1).startsWith("/"),
          statusCode: z.union([z.literal(301), z.literal(302)]).default(301),
        })
        .parse(body);
      const id = await saveSeoRedirect(data);
      await recordAuditLog(db, staff, "seo.redirect.save", "seo_redirect", id, data);
      return jsonOk({ id }, 201);
    }

    if (body.action === "save_review") {
      const data = z
        .object({
          id: z.string().optional(),
          guestName: z.string().min(2).max(120),
          guestCountry: z.string().min(2).max(80).default("Egypt"),
          rating: z.number().int().min(1).max(5).default(5),
          comment: locSchema,
          roomSlug: z.string().max(120).nullable().optional(),
          stayDate: z.string().max(30).nullable().optional(),
          isFeatured: z.boolean().default(true),
          isActive: z.boolean().default(true),
        })
        .parse(body);
      const id = await saveGuestReview(data);
      await recordAuditLog(db, staff, "review.save", "guest_review", id);
      return jsonOk({ id }, 201);
    }

    if (body.action === "save_analytics") {
      const data = z
        .object({
          ga4MeasurementId: z.string().max(60).default(""),
          gscVerificationToken: z.string().max(120).default(""),
          gscSiteUrl: z.string().max(240).default(""),
          gbpUrl: z.string().max(300).default(""),
        })
        .parse(body);
      await saveAnalyticsSettings(data, staff.id);
      await recordAuditLog(db, staff, "seo.analytics.save", "site_settings", "analytics_integrations");
      return jsonOk({ saved: true });
    }

    return jsonError(new Error("Unknown SEO action"));
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("seo:manage");
    const url = new URL(request.url);
    const redirectId = url.searchParams.get("redirectId");
    const reviewId = url.searchParams.get("reviewId");
    const db = await getDb();

    if (redirectId) {
      await deleteSeoRedirect(redirectId);
      await recordAuditLog(db, staff, "seo.redirect.delete", "seo_redirect", redirectId);
      return jsonOk({ deleted: true });
    }
    if (reviewId) {
      await deleteGuestReview(reviewId);
      await recordAuditLog(db, staff, "review.delete", "guest_review", reviewId);
      return jsonOk({ deleted: true });
    }
    return jsonError(new Error("Missing redirectId or reviewId"));
  } catch (err) {
    return jsonError(err);
  }
}
