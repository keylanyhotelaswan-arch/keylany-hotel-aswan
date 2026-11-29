import crypto from "node:crypto";
import { listRooms } from "@/features/rooms/service";
import { listTours } from "@/features/tours/service";
import { getDb } from "@/lib/db";
import type {
  AnalyticsIntegrationSettings,
  GuestReview,
  LocalizedText,
  SeoOverride,
  SeoRedirect,
} from "@/types/hotel";

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const EMPTY_LOC: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };

export async function listSeoOverrides(): Promise<SeoOverride[]> {
  const db = await getDb();
  const rows = await db.query<{
    page_key: string;
    canonical_url: string | null;
    robots_index: number | boolean;
    title_json: string;
    description_json: string;
    keywords_json: string;
    og_image: string | null;
    updated_at: string;
  }>("SELECT * FROM seo_overrides ORDER BY page_key ASC");

  return rows.map((r) => ({
    pageKey: r.page_key,
    canonicalUrl: r.canonical_url,
    robotsIndex: Boolean(r.robots_index),
    title: parseJson<LocalizedText>(r.title_json, EMPTY_LOC),
    description: parseJson<LocalizedText>(r.description_json, EMPTY_LOC),
    keywords: parseJson<LocalizedText>(r.keywords_json, EMPTY_LOC),
    ogImage: r.og_image,
    updatedAt: r.updated_at,
  }));
}

export async function getSeoOverride(pageKey: string): Promise<SeoOverride | null> {
  const db = await getDb();
  const r = await db.queryOne<{
    page_key: string;
    canonical_url: string | null;
    robots_index: number | boolean;
    title_json: string;
    description_json: string;
    keywords_json: string;
    og_image: string | null;
    updated_at: string;
  }>("SELECT * FROM seo_overrides WHERE page_key = $1", [pageKey]);
  if (!r) return null;
  return {
    pageKey: r.page_key,
    canonicalUrl: r.canonical_url,
    robotsIndex: Boolean(r.robots_index),
    title: parseJson<LocalizedText>(r.title_json, EMPTY_LOC),
    description: parseJson<LocalizedText>(r.description_json, EMPTY_LOC),
    keywords: parseJson<LocalizedText>(r.keywords_json, EMPTY_LOC),
    ogImage: r.og_image,
    updatedAt: r.updated_at,
  };
}

export async function saveSeoOverride(
  input: {
    pageKey: string;
    canonicalUrl?: string | null;
    robotsIndex: boolean;
    title: LocalizedText;
    description: LocalizedText;
    keywords: LocalizedText;
    ogImage?: string | null;
  },
  updatedBy: string
): Promise<void> {
  const db = await getDb();
  await db.execute(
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
      input.pageKey.trim(),
      input.canonicalUrl?.trim() || null,
      input.robotsIndex ? 1 : 0,
      JSON.stringify(input.title),
      JSON.stringify(input.description),
      JSON.stringify(input.keywords),
      input.ogImage?.trim() || null,
      updatedBy,
    ]
  );
}

export async function listSeoRedirects(): Promise<SeoRedirect[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    source_path: string;
    target_path: string;
    status_code: number;
    is_active: number | boolean;
    created_at: string;
  }>("SELECT * FROM seo_redirects ORDER BY created_at DESC");
  return rows.map((r) => ({
    id: r.id,
    sourcePath: r.source_path,
    targetPath: r.target_path,
    statusCode: Number(r.status_code) === 302 ? 302 : 301,
    isActive: Boolean(r.is_active),
    createdAt: r.created_at,
  }));
}

export async function saveSeoRedirect(input: {
  sourcePath: string;
  targetPath: string;
  statusCode: 301 | 302;
}): Promise<string> {
  const db = await getDb();
  const id = `red_${crypto.randomUUID().slice(0, 8)}`;
  await db.execute(
    `INSERT INTO seo_redirects (id, source_path, target_path, status_code, is_active)
     VALUES ($1,$2,$3,$4,1)
     ON CONFLICT (source_path) DO UPDATE SET target_path = EXCLUDED.target_path, status_code = EXCLUDED.status_code, is_active = 1`,
    [id, input.sourcePath.trim(), input.targetPath.trim(), input.statusCode]
  );
  return id;
}

export async function deleteSeoRedirect(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM seo_redirects WHERE id = $1", [id]);
}

export async function listGuestReviews(activeOnly = false): Promise<GuestReview[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    guest_name: string;
    guest_country: string;
    rating: number;
    comment_json: string;
    room_slug: string | null;
    stay_date: string | null;
    is_featured: number | boolean;
    is_active: number | boolean;
  }>(
    `SELECT * FROM guest_reviews ${activeOnly ? "WHERE is_active = 1" : ""} ORDER BY created_at DESC`
  );
  return rows.map((r) => ({
    id: r.id,
    guestName: r.guest_name,
    guestCountry: r.guest_country,
    rating: Number(r.rating),
    comment: parseJson<LocalizedText>(r.comment_json, EMPTY_LOC),
    roomSlug: r.room_slug,
    stayDate: r.stay_date,
    isFeatured: Boolean(r.is_featured),
    isActive: Boolean(r.is_active),
  }));
}

export async function saveGuestReview(input: {
  id?: string;
  guestName: string;
  guestCountry: string;
  rating: number;
  comment: LocalizedText;
  roomSlug?: string | null;
  stayDate?: string | null;
  isFeatured: boolean;
  isActive: boolean;
}): Promise<string> {
  const db = await getDb();
  const id = input.id || `rev_${crypto.randomUUID().slice(0, 8)}`;
  await db.execute(
    `INSERT INTO guest_reviews (id, guest_name, guest_country, rating, comment_json, room_slug, stay_date, is_featured, is_active)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
     ON CONFLICT (id) DO UPDATE SET
       guest_name = EXCLUDED.guest_name,
       guest_country = EXCLUDED.guest_country,
       rating = EXCLUDED.rating,
       comment_json = EXCLUDED.comment_json,
       room_slug = EXCLUDED.room_slug,
       stay_date = EXCLUDED.stay_date,
       is_featured = EXCLUDED.is_featured,
       is_active = EXCLUDED.is_active`,
    [
      id,
      input.guestName.trim(),
      input.guestCountry.trim() || "Egypt",
      Math.max(1, Math.min(5, Math.round(input.rating))),
      JSON.stringify(input.comment),
      input.roomSlug?.trim() || null,
      input.stayDate?.trim() || null,
      input.isFeatured ? 1 : 0,
      input.isActive ? 1 : 0,
    ]
  );
  return id;
}

export async function deleteGuestReview(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM guest_reviews WHERE id = $1", [id]);
}

export async function getAnalyticsSettings(): Promise<AnalyticsIntegrationSettings> {
  const db = await getDb();
  const row = await db.queryOne<{ value_json: string }>(
    "SELECT value_json FROM site_settings WHERE key = 'analytics_integrations'"
  );
  const parsed = row
    ? parseJson<Partial<AnalyticsIntegrationSettings>>(row.value_json, {})
    : {};
  return {
    ga4MeasurementId: parsed.ga4MeasurementId || "",
    gscVerificationToken: parsed.gscVerificationToken || "",
    gscSiteUrl: parsed.gscSiteUrl || "",
    gbpUrl: parsed.gbpUrl || "",
  };
}

export async function saveAnalyticsSettings(
  settings: AnalyticsIntegrationSettings,
  updatedBy: string
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO site_settings (key, value_json, updated_by, updated_at)
     VALUES ('analytics_integrations', $1, $2, CURRENT_TIMESTAMP)
     ON CONFLICT (key) DO UPDATE SET value_json = EXCLUDED.value_json, updated_by = EXCLUDED.updated_by, updated_at = CURRENT_TIMESTAMP`,
    [JSON.stringify(settings), updatedBy]
  );
}

export async function runSeoAudit(): Promise<{
  totalPagesTracked: number;
  pagesMissingOverrides: string[];
  imagesMissingAlt: number;
  duplicateDescriptions: string[];
}> {
  const [rooms, tours, overrides] = await Promise.all([
    listRooms(true),
    listTours(true),
    listSeoOverrides(),
  ]);

  const overrideMap = new Map(overrides.map((o) => [o.pageKey, o]));
  const expectedKeys = [
    "/",
    "/rooms",
    "/tours",
    "/booking",
    "/about",
    "/contact",
    ...rooms.map((r) => `/rooms/${r.slug}`),
    ...tours.map((t) => `/tours/${t.slug}`),
  ];

  const pagesMissingOverrides = expectedKeys.filter((k) => !overrideMap.has(k));

  let imagesMissingAlt = 0;
  for (const room of rooms) {
    for (const img of room.images) {
      if (!img.alt.ar?.trim() || !img.alt.en?.trim()) {
        imagesMissingAlt++;
      }
    }
  }

  const descSeen = new Map<string, string[]>();
  for (const o of overrides) {
    const d = o.description.en.trim().toLowerCase();
    if (!d) continue;
    const arr = descSeen.get(d) ?? [];
    arr.push(o.pageKey);
    descSeen.set(d, arr);
  }
  const duplicateDescriptions = Array.from(descSeen.values())
    .filter((keys) => keys.length > 1)
    .map((keys) => keys.join(", "));

  return {
    totalPagesTracked: expectedKeys.length,
    pagesMissingOverrides,
    imagesMissingAlt,
    duplicateDescriptions,
  };
}
