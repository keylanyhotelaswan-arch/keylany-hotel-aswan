import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const staff = await requireStaffPermission("settings:manage");
    const db = await getDb();

    const [
      roomTypes,
      roomImages,
      pricingSeasons,
      seasonalPrices,
      bookingRequests,
      inventoryBlocks,
      tours,
      tourBookingRequests,
      galleryImages,
      mediaAssets,
      contentVersions,
      faqs,
      siteSettings,
      seoOverrides,
      seoRedirects,
      guestReviews,
      improvementTasks,
      pricingHistoryLogs,
      auditLogs,
    ] = await Promise.all([
      db.query("SELECT * FROM room_types"),
      db.query("SELECT * FROM room_images"),
      db.query("SELECT * FROM pricing_seasons"),
      db.query("SELECT * FROM seasonal_room_prices"),
      db.query("SELECT * FROM booking_requests"),
      db.query("SELECT * FROM room_inventory_blocks"),
      db.query("SELECT * FROM tours"),
      db.query("SELECT * FROM tour_booking_requests"),
      db.query("SELECT * FROM gallery_images"),
      db.query("SELECT * FROM media_assets"),
      db.query("SELECT * FROM site_content_versions"),
      db.query("SELECT * FROM faqs"),
      db.query("SELECT * FROM site_settings"),
      db.query("SELECT * FROM seo_overrides"),
      db.query("SELECT * FROM seo_redirects"),
      db.query("SELECT * FROM guest_reviews"),
      db.query("SELECT * FROM improvement_tasks"),
      db.query("SELECT * FROM pricing_history_logs ORDER BY created_at DESC LIMIT 200"),
      db.query("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 200"),
    ]);

    await db.execute(
      `INSERT INTO site_settings (key, value_json, updated_by, updated_at)
       VALUES ('last_backup_at', $1, $2, CURRENT_TIMESTAMP)
       ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = CURRENT_TIMESTAMP`,
      [JSON.stringify({ exportedAt: new Date().toISOString() }), staff.id]
    );

    await recordAuditLog(db, staff, "backup.export", "database", null, {
      driver: db.driver,
    });

    const payload = {
      exportedAt: new Date().toISOString(),
      exportedBy: staff.email,
      driver: db.driver,
      tables: {
        room_types: roomTypes,
        room_images: roomImages,
        pricing_seasons: pricingSeasons,
        seasonal_room_prices: seasonalPrices,
        booking_requests: bookingRequests,
        room_inventory_blocks: inventoryBlocks,
        tours,
        tour_booking_requests: tourBookingRequests,
        gallery_images: galleryImages,
        media_assets: mediaAssets,
        site_content_versions: contentVersions,
        faqs,
        site_settings: siteSettings,
        seo_overrides: seoOverrides,
        seo_redirects: seoRedirects,
        guest_reviews: guestReviews,
        improvement_tasks: improvementTasks,
        pricing_history_logs: pricingHistoryLogs,
        audit_logs: auditLogs,
      },
    };

    const filename = `keylany-hotel-backup-${new Date().toISOString().slice(0, 10)}.json`;

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (err) {
    return jsonError(err);
  }
}

const restoreSchema = z.object({
  tables: z.object({
    site_settings: z.array(z.record(z.unknown())).optional(),
    seo_overrides: z.array(z.record(z.unknown())).optional(),
    seo_redirects: z.array(z.record(z.unknown())).optional(),
    guest_reviews: z.array(z.record(z.unknown())).optional(),
    faqs: z.array(z.record(z.unknown())).optional(),
  }),
});

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("settings:manage");
    const parsed = restoreSchema.parse(await request.json());
    const db = await getDb();

    // Always create a pre-restore SQLite file copy if running on SQLite
    if (db.driver === "sqlite") {
      const sqlitePath =
        process.env.SQLITE_PATH || path.join(process.cwd(), "data", "keylany.db");
      if (fs.existsSync(sqlitePath)) {
        const backupDir = path.join(process.cwd(), "data", "backups");
        fs.mkdirSync(backupDir, { recursive: true });
        fs.copyFileSync(
          sqlitePath,
          path.join(backupDir, `pre-restore-${Date.now()}.db`)
        );
      }
    }

    let restoredCounts = 0;
    await db.transaction(async (tx) => {
      for (const row of parsed.tables.site_settings ?? []) {
        if (typeof row.key === "string" && typeof row.value_json === "string") {
          await tx.execute(
            `INSERT INTO site_settings (key, value_json, updated_by, updated_at)
             VALUES ($1, $2, $3, CURRENT_TIMESTAMP)
             ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = CURRENT_TIMESTAMP`,
            [row.key, row.value_json, staff.id]
          );
          restoredCounts++;
        }
      }
      for (const row of parsed.tables.seo_overrides ?? []) {
        if (typeof row.page_key === "string") {
          await tx.execute(
            `INSERT INTO seo_overrides (page_key, canonical_url, robots_index, title_json, description_json, keywords_json, og_image, updated_by, updated_at)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,CURRENT_TIMESTAMP)
             ON CONFLICT (page_key) DO UPDATE SET
               canonical_url = EXCLUDED.canonical_url,
               robots_index = EXCLUDED.robots_index,
               title_json = EXCLUDED.title_json,
               description_json = EXCLUDED.description_json,
               keywords_json = EXCLUDED.keywords_json,
               og_image = EXCLUDED.og_image,
               updated_by = EXCLUDED.updated_by,
               updated_at = CURRENT_TIMESTAMP`,
            [
              row.page_key,
              typeof row.canonical_url === "string" ? row.canonical_url : null,
              row.robots_index ? 1 : 0,
              String(row.title_json || "{}"),
              String(row.description_json || "{}"),
              String(row.keywords_json || "{}"),
              typeof row.og_image === "string" ? row.og_image : null,
              staff.id,
            ]
          );
          restoredCounts++;
        }
      }
      for (const row of parsed.tables.guest_reviews ?? []) {
        if (typeof row.id === "string" && typeof row.guest_name === "string") {
          await tx.execute(
            `INSERT INTO guest_reviews (id, guest_name, guest_country, rating, comment_json, room_slug, stay_date, is_featured, is_active)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
             ON CONFLICT (id) DO NOTHING`,
            [
              row.id,
              row.guest_name,
              String(row.guest_country || "Egypt"),
              Number(row.rating || 5),
              String(row.comment_json || "{}"),
              typeof row.room_slug === "string" ? row.room_slug : null,
              typeof row.stay_date === "string" ? row.stay_date : null,
              row.is_featured ? 1 : 0,
              row.is_active === 0 ? 0 : 1,
            ]
          );
          restoredCounts++;
        }
      }
      await recordAuditLog(tx, staff, "backup.restore", "database", null, {
        restoredCounts,
      });
    });

    return jsonOk({ restored: true, restoredCounts });
  } catch (err) {
    return jsonError(err);
  }
}
