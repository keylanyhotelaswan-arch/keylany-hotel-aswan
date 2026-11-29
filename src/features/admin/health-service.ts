import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { TRANSLATIONS } from "@/features/localization/dictionary";
import { ALLOCATOR_I18N } from "@/features/rooms/allocator-i18n";
import { listRooms } from "@/features/rooms/service";
import { listTours } from "@/features/tours/service";
import { runSeoAudit } from "@/features/admin/seo-service";
import { recordAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import {
  SUPPORTED_LOCALES,
  type HealthScanReport,
  type HealthScanSummary,
  type ImprovementStatus,
  type ImprovementTask,
  type IssueSeverity,
  type StaffUser,
} from "@/types/hotel";

const EXPECTED_PUBLIC_ROUTES = [
  "",
  "about",
  "rooms",
  "rooms/[slug]",
  "allocation",
  "gallery",
  "tours",
  "tours/[slug]",
  "services",
  "location",
  "contact",
  "booking",
  "faq",
];

function checkPublicAssetExists(imageUrl: string): boolean {
  if (!imageUrl.startsWith("/")) return true;
  const normalized = imageUrl.replace(/^\/+/, "").split("?")[0];
  const abs = path.join(process.cwd(), "public", normalized);
  return fs.existsSync(abs);
}

export async function runWebsiteHealthScan(
  actor: StaffUser
): Promise<{ report: HealthScanReport; tasks: ImprovementTask[] }> {
  const db = await getDb();
  const scanId = `scan_${crypto.randomUUID().slice(0, 8)}`;

  // 1. Database Connectivity
  let databaseConnected = false;
  try {
    await db.queryOne("SELECT 1 as ok");
    databaseConnected = true;
  } catch {
    databaseConnected = false;
  }

  // 2. Route Presence Verification
  const brokenInternalLinks: string[] = [];
  for (const rel of EXPECTED_PUBLIC_ROUTES) {
    const pageFile = rel
      ? path.join(process.cwd(), "src", "app", ...rel.split("/"), "page.tsx")
      : path.join(process.cwd(), "src", "app", "page.tsx");
    if (!fs.existsSync(pageFile)) {
      brokenInternalLinks.push(`/${rel}`);
    }
  }

  // 3. Asset & Image Verification (rooms, tours, media_assets)
  const [rooms, tours] = await Promise.all([listRooms(false), listTours(false)]);
  const mediaRows = await db.query<{
    id: string;
    image_url: string;
    permission_status: string;
    is_placeholder: number | boolean;
    alt_json: string;
  }>("SELECT id, image_url, permission_status, is_placeholder, alt_json FROM media_assets WHERE is_active = 1");

  const missingPublicAssets: string[] = [];
  let placeholderImageCount = 0;
  let unapprovedMediaCount = 0;
  const seoIssues: string[] = [];

  for (const room of rooms) {
    for (const img of room.images) {
      if (!checkPublicAssetExists(img.imageUrl)) {
        missingPublicAssets.push(`Room ${room.slug}: ${img.imageUrl}`);
      }
      if (img.isPlaceholder) {
        placeholderImageCount += 1;
      }
      if (!img.alt.en?.trim() || !img.alt.ar?.trim()) {
        seoIssues.push(`Missing EN/AR ALT text on room image ${img.id}`);
      }
    }
  }

  for (const tour of tours) {
    if (!checkPublicAssetExists(tour.imageUrl)) {
      missingPublicAssets.push(`Tour ${tour.slug}: ${tour.imageUrl}`);
    }
    if (tour.imageUrl.includes("placeholder")) {
      placeholderImageCount += 1;
    }
  }

  for (const m of mediaRows) {
    if (!checkPublicAssetExists(m.image_url)) {
      missingPublicAssets.push(`Media ${m.id}: ${m.image_url}`);
    }
    if (m.permission_status !== "approved") {
      unapprovedMediaCount += 1;
    }
  }

  // 4. Multilingual Completeness Check across all 5 languages
  const missingTranslationKeys: string[] = [];
  for (const loc of SUPPORTED_LOCALES) {
    const dict = TRANSLATIONS[loc];
    if (!dict?.hero?.title || !dict?.nav?.bookNow || !dict?.booking?.submitButton) {
      missingTranslationKeys.push(`TRANSLATIONS.${loc}`);
    }
    const alloc = ALLOCATOR_I18N[loc];
    if (!alloc?.allocatorTitle || !alloc?.capacitySummaryTitle) {
      missingTranslationKeys.push(`ALLOCATOR_I18N.${loc}`);
    }
    for (const room of rooms) {
      if (!room.names[loc]?.trim()) {
        missingTranslationKeys.push(`room(${room.slug}).names.${loc}`);
      }
    }
  }

  // 5. SEO & Structured Data Files Check
  const robotsPath = path.join(process.cwd(), "src", "app", "robots.ts");
  const sitemapPath = path.join(process.cwd(), "src", "app", "sitemap.ts");
  if (!fs.existsSync(robotsPath)) seoIssues.push("Missing src/app/robots.ts");
  if (!fs.existsSync(sitemapPath)) seoIssues.push("Missing src/app/sitemap.ts");
  const seoAudit = await runSeoAudit().catch(() => null);
  if (seoAudit) {
    if (seoAudit.pagesMissingOverrides.length > 0) {
      seoIssues.push(
        `${seoAudit.pagesMissingOverrides.length} page(s) using fallback SEO metadata without custom overrides (${seoAudit.pagesMissingOverrides.slice(0, 4).join(", ")}).`
      );
    }
    if (seoAudit.imagesMissingAlt > 0) {
      seoIssues.push(`${seoAudit.imagesMissingAlt} room image(s) missing bilingual ALT text.`);
    }
    if (seoAudit.duplicateDescriptions.length > 0) {
      seoIssues.push(`Duplicate meta descriptions on: ${seoAudit.duplicateDescriptions.join("; ")}`);
    }
  }

  // 6. Security & Deployment Alerts
  const securityAlerts: string[] = [];
  const authSecret = process.env.AUTH_SECRET || "";
  if (!authSecret || authSecret.includes("change-this") || authSecret.length < 32) {
    securityAlerts.push("AUTH_SECRET is weak or default; rotate before production.");
  }
  if (process.env.ADMIN_SEED_DISABLED !== "true") {
    securityAlerts.push(
      "ADMIN_SEED_DISABLED is false (expected in local dev; set true and rotate seed passwords in production)."
    );
  }
  if (db.driver === "sqlite") {
    securityAlerts.push(
      "Running on local SQLite fallback; configure PostgreSQL/Supabase DATABASE_URL for production."
    );
  }
  const lastBackupRow = await db
    .queryOne<{ value_json: string }>("SELECT value_json FROM site_settings WHERE key = 'last_backup_at'")
    .catch(() => null);
  if (!lastBackupRow) {
    securityAlerts.push(
      "No verified admin JSON backup recorded in database settings yet; download a backup snapshot regularly."
    );
  }

  const performanceNotes: string[] = [];
  if (placeholderImageCount > 0) {
    performanceNotes.push(
      `${placeholderImageCount} placeholder SVG asset(s) active; replace with optimized WebP/AVIF owner photos (1600×1000).`
    );
  } else {
    performanceNotes.push("All primary visuals use uploaded property photography.");
  }

  // Compute health score
  let score = 100;
  if (!databaseConnected) score -= 40;
  score -= brokenInternalLinks.length * 10;
  score -= missingPublicAssets.length * 8;
  score -= Math.min(15, missingTranslationKeys.length * 3);
  score -= Math.min(15, seoIssues.length * 4);
  if (placeholderImageCount > 0) score -= 8;
  if (unapprovedMediaCount > 0) score -= 5;
  score = Math.max(0, Math.min(100, score));

  const summary: HealthScanSummary = {
    databaseConnected,
    databaseDriver: db.driver,
    totalRoutesChecked: EXPECTED_PUBLIC_ROUTES.length,
    brokenInternalLinks,
    missingPublicAssets,
    placeholderImageCount,
    unapprovedMediaCount,
    missingTranslationKeys,
    seoIssues,
    securityAlerts,
    performanceNotes,
  };

  // Generate Improvement Recommendations awaiting Admin Approval
  const draftRecommendations: Array<{
    category: string;
    severity: IssueSeverity;
    title: string;
    description: string;
    recommendation: string;
  }> = [];

  if (placeholderImageCount > 0) {
    draftRecommendations.push({
      category: "media",
      severity: "high",
      title: "Replace temporary placeholder visuals with authorized hotel photographs",
      description: `${placeholderImageCount} placeholder graphics are currently active across room categories, tours, or hero sections.`,
      recommendation:
        "Use Room Photo Import & Management to upload owner-approved photographs (1600×1000+ WebP/JPEG) and set permission status to Approved.",
    });
  }
  if (unapprovedMediaCount > 0) {
    draftRecommendations.push({
      category: "compliance",
      severity: "high",
      title: "Review media assets pending commercial authorization",
      description: `${unapprovedMediaCount} asset(s) in the Media Library are not yet approved for commercial publication.`,
      recommendation:
        "Verify property owner authorization before changing permission status to Approved.",
    });
  }
  if (missingPublicAssets.length > 0) {
    draftRecommendations.push({
      category: "assets",
      severity: "critical",
      title: "Missing local image files detected",
      description: missingPublicAssets.join("; "),
      recommendation: "Re-upload the missing images or update the asset reference.",
    });
  }
  if (brokenInternalLinks.length > 0) {
    draftRecommendations.push({
      category: "routing",
      severity: "critical",
      title: "Missing public routes detected",
      description: `Missing route files: ${brokenInternalLinks.join(", ")}`,
      recommendation: "Restore missing App Router page.tsx files.",
    });
  }
  if (missingTranslationKeys.length > 0) {
    draftRecommendations.push({
      category: "localization",
      severity: "medium",
      title: "Incomplete multilingual fields detected",
      description: `Missing keys: ${missingTranslationKeys.slice(0, 5).join(", ")}`,
      recommendation: "Complete all 5 language strings (ar, en, de, fr, zh).",
    });
  }
  if (db.driver === "sqlite") {
    draftRecommendations.push({
      category: "infrastructure",
      severity: "medium",
      title: "Switch database to managed PostgreSQL / Supabase for production",
      description: "Application is currently running on local SQLite fallback.",
      recommendation:
        "Configure DATABASE_URL & DB_DRIVER=postgres in production environment variables and run database migrations.",
    });
  }

  await db.transaction(async (tx) => {
    await tx.execute(
      `INSERT INTO health_scans (id, triggered_by, overall_score, summary_json)
       VALUES ($1, $2, $3, $4)`,
      [scanId, actor.id, score, JSON.stringify(summary)]
    );

    // Insert new recommendations if no open pending_approval task has the same title
    for (const rec of draftRecommendations) {
      const existing = await tx.queryOne<{ id: string }>(
        `SELECT id FROM improvement_tasks WHERE title = $1 AND status IN ('pending_approval', 'approved') LIMIT 1`,
        [rec.title]
      );
      if (!existing) {
        await tx.execute(
          `INSERT INTO improvement_tasks (id, scan_id, category, severity, title, description, recommendation, status)
           VALUES ($1,$2,$3,$4,$5,$6,$7,'pending_approval')`,
          [
            `imp_${crypto.randomUUID().slice(0, 8)}`,
            scanId,
            rec.category,
            rec.severity,
            rec.title,
            rec.description,
            rec.recommendation,
          ]
        );
      }
    }

    await recordAuditLog(tx, actor, "health.scan", "health_scan", scanId, {
      overallScore: score,
      recommendationsGenerated: draftRecommendations.length,
    });
  });

  const [report, tasks] = await Promise.all([
    getLatestHealthScan(),
    listImprovementTasks(),
  ]);

  return {
    report: report || {
      id: scanId,
      overallScore: score,
      summary,
      createdAt: new Date().toISOString(),
    },
    tasks,
  };
}

export async function getLatestHealthScan(): Promise<HealthScanReport | null> {
  const db = await getDb();
  const row = await db.queryOne<{
    id: string;
    overall_score: number;
    summary_json: string;
    created_at: string;
  }>("SELECT id, overall_score, summary_json, created_at FROM health_scans ORDER BY created_at DESC LIMIT 1");
  if (!row) return null;
  return {
    id: row.id,
    overallScore: Number(row.overall_score),
    summary: JSON.parse(row.summary_json) as HealthScanSummary,
    createdAt: row.created_at,
  };
}

export async function listImprovementTasks(): Promise<ImprovementTask[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    scan_id: string;
    category: string;
    severity: IssueSeverity;
    title: string;
    description: string;
    recommendation: string;
    status: ImprovementStatus;
    approved_by: string | null;
    resolution_notes: string | null;
    created_at: string;
    updated_at: string;
  }>("SELECT * FROM improvement_tasks ORDER BY created_at DESC");

  return rows.map((r) => ({
    id: r.id,
    scanId: r.scan_id,
    category: r.category,
    severity: r.severity,
    title: r.title,
    description: r.description,
    recommendation: r.recommendation,
    status: r.status,
    approvedBy: r.approved_by,
    resolutionNotes: r.resolution_notes,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function updateImprovementTask(
  taskId: string,
  actor: StaffUser,
  updates: { status: ImprovementStatus; resolutionNotes?: string | null }
): Promise<void> {
  const db = await getDb();
  await db.transaction(async (tx) => {
    await tx.execute(
      `UPDATE improvement_tasks
       SET status = $1,
           approved_by = $2,
           resolution_notes = COALESCE($3, resolution_notes),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4`,
      [updates.status, actor.id, updates.resolutionNotes ?? null, taskId]
    );
    await recordAuditLog(tx, actor, "improvement.update", "improvement_task", taskId, {
      status: updates.status,
      resolutionNotes: updates.resolutionNotes,
    });
  });
}
