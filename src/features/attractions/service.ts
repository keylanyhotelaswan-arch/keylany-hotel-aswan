import crypto from "node:crypto";
import { getDb, type DbAdapter } from "@/lib/db";
import type { AttractionCategory, AswanAttraction, LocalizedText } from "@/types/hotel";
import { DEFAULT_ASWAN_ATTRACTIONS } from "./default-attractions";

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface AttractionRow {
  id: string;
  slug: string;
  category: AttractionCategory;
  show_in_nearby: number | boolean;
  show_in_attractions: number | boolean;
  names_json: string;
  short_descriptions_json: string;
  descriptions_json: string;
  alt_texts_json: string;
  distance_label: string;
  distance_km: number;
  is_indicative: number | boolean;
  walk_time_json: string | null;
  drive_time_json: string | null;
  transport_mode_json: string;
  latitude: number;
  longitude: number;
  maps_url: string;
  image_url: string;
  gallery_json: string;
  linked_tour_slugs_json: string;
  is_active: number | boolean;
  sort_order: number;
}

const EMPTY_LOC: LocalizedText = { ar: "", en: "" };

function mapAttractionRow(row: AttractionRow): AswanAttraction {
  return {
    id: row.id,
    slug: row.slug,
    category: row.category,
    showInNearby: Boolean(row.show_in_nearby),
    showInAttractions: Boolean(row.show_in_attractions),
    names: parseJson<LocalizedText>(row.names_json, EMPTY_LOC),
    shortDescriptions: parseJson<LocalizedText>(row.short_descriptions_json, EMPTY_LOC),
    descriptions: parseJson<LocalizedText>(row.descriptions_json, EMPTY_LOC),
    altTexts: parseJson<LocalizedText>(row.alt_texts_json, EMPTY_LOC),
    distanceLabel: row.distance_label,
    distanceKm: Number(row.distance_km),
    isIndicative: Boolean(row.is_indicative),
    walkTime: row.walk_time_json
      ? parseJson<LocalizedText | null>(row.walk_time_json, null)
      : null,
    driveTime: row.drive_time_json
      ? parseJson<LocalizedText | null>(row.drive_time_json, null)
      : null,
    transportMode: parseJson<LocalizedText>(row.transport_mode_json, EMPTY_LOC),
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    mapsUrl: row.maps_url,
    imageUrl: row.image_url,
    gallery: parseJson<string[]>(row.gallery_json, []),
    linkedTourSlugs: parseJson<string[]>(row.linked_tour_slugs_json, []),
    isActive: Boolean(row.is_active),
    sortOrder: Number(row.sort_order),
  };
}

let seededPromise: Promise<void> | null = null;

async function ensureAttractionsSeeded(db: DbAdapter): Promise<void> {
  if (!seededPromise) {
    seededPromise = (async () => {
      const countRow = await db.queryOne<{ cnt: number | string }>(
        "SELECT COUNT(*) as cnt FROM aswan_attractions"
      );
      if (Number(countRow?.cnt ?? 0) > 0) return;

      for (const item of DEFAULT_ASWAN_ATTRACTIONS) {
        await db.execute(
          `INSERT INTO aswan_attractions (
            id, slug, category, show_in_nearby, show_in_attractions,
            names_json, short_descriptions_json, descriptions_json, alt_texts_json,
            distance_label, distance_km, is_indicative,
            walk_time_json, drive_time_json, transport_mode_json,
            latitude, longitude, maps_url, image_url, gallery_json, linked_tour_slugs_json,
            is_active, sort_order
          ) VALUES (
            $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,1,$22
          ) ON CONFLICT (slug) DO NOTHING`,
          [
            item.id,
            item.slug,
            item.category,
            item.showInNearby ? 1 : 0,
            item.showInAttractions ? 1 : 0,
            JSON.stringify(item.names),
            JSON.stringify(item.shortDescriptions),
            JSON.stringify(item.descriptions),
            JSON.stringify(item.altTexts),
            item.distanceLabel,
            item.distanceKm,
            item.isIndicative ? 1 : 0,
            item.walkTime ? JSON.stringify(item.walkTime) : null,
            item.driveTime ? JSON.stringify(item.driveTime) : null,
            JSON.stringify(item.transportMode),
            item.latitude,
            item.longitude,
            item.mapsUrl,
            item.imageUrl,
            JSON.stringify([item.imageUrl]),
            JSON.stringify(item.linkedTourSlugs),
            item.sortOrder,
          ]
        );
      }
    })().catch((err) => {
      seededPromise = null;
      throw err;
    });
  }
  await seededPromise;
}

export async function listAttractions(options?: {
  activeOnly?: boolean;
  nearbyOnly?: boolean;
  attractionsOnly?: boolean;
  category?: AttractionCategory;
}): Promise<AswanAttraction[]> {
  const db = await getDb();
  await ensureAttractionsSeeded(db);

  const clauses: string[] = [];
  const params: (string | number)[] = [];

  if (options?.activeOnly) {
    clauses.push("is_active = 1");
  }
  if (options?.nearbyOnly) {
    clauses.push("show_in_nearby = 1");
  }
  if (options?.attractionsOnly) {
    clauses.push("show_in_attractions = 1");
  }
  if (options?.category) {
    params.push(options.category);
    clauses.push(`category = $${params.length}`);
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = await db.query<AttractionRow>(
    `SELECT * FROM aswan_attractions ${where} ORDER BY sort_order ASC, id ASC`,
    params
  );
  return rows.map(mapAttractionRow);
}

export async function getAttractionBySlug(
  slug: string
): Promise<AswanAttraction | null> {
  const db = await getDb();
  await ensureAttractionsSeeded(db);
  const row = await db.queryOne<AttractionRow>(
    "SELECT * FROM aswan_attractions WHERE slug = $1",
    [slug]
  );
  return row ? mapAttractionRow(row) : null;
}

export async function getAttractionById(
  id: string
): Promise<AswanAttraction | null> {
  const db = await getDb();
  await ensureAttractionsSeeded(db);
  const row = await db.queryOne<AttractionRow>(
    "SELECT * FROM aswan_attractions WHERE id = $1",
    [id]
  );
  return row ? mapAttractionRow(row) : null;
}

export async function saveAttraction(input: {
  id?: string;
  slug: string;
  category: AttractionCategory;
  showInNearby: boolean;
  showInAttractions: boolean;
  names: LocalizedText;
  shortDescriptions: LocalizedText;
  descriptions: LocalizedText;
  altTexts: LocalizedText;
  distanceLabel: string;
  distanceKm: number;
  isIndicative: boolean;
  walkTime?: LocalizedText | null;
  driveTime?: LocalizedText | null;
  transportMode: LocalizedText;
  latitude: number;
  longitude: number;
  mapsUrl: string;
  imageUrl: string;
  gallery?: string[];
  linkedTourSlugs?: string[];
  isActive: boolean;
  sortOrder: number;
}): Promise<string> {
  const db = await getDb();
  await ensureAttractionsSeeded(db);

  const id = input.id || `attr_${crypto.randomUUID().slice(0, 8)}`;
  const galleryJson = JSON.stringify(
    input.gallery && input.gallery.length > 0 ? input.gallery : [input.imageUrl]
  );
  const linkedToursJson = JSON.stringify(input.linkedTourSlugs || []);

  if (input.id) {
    await db.execute(
      `UPDATE aswan_attractions
       SET slug = $1,
           category = $2,
           show_in_nearby = $3,
           show_in_attractions = $4,
           names_json = $5,
           short_descriptions_json = $6,
           descriptions_json = $7,
           alt_texts_json = $8,
           distance_label = $9,
           distance_km = $10,
           is_indicative = $11,
           walk_time_json = $12,
           drive_time_json = $13,
           transport_mode_json = $14,
           latitude = $15,
           longitude = $16,
           maps_url = $17,
           image_url = $18,
           gallery_json = $19,
           linked_tour_slugs_json = $20,
           is_active = $21,
           sort_order = $22,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $23`,
      [
        input.slug,
        input.category,
        input.showInNearby ? 1 : 0,
        input.showInAttractions ? 1 : 0,
        JSON.stringify(input.names),
        JSON.stringify(input.shortDescriptions),
        JSON.stringify(input.descriptions),
        JSON.stringify(input.altTexts),
        input.distanceLabel,
        input.distanceKm,
        input.isIndicative ? 1 : 0,
        input.walkTime ? JSON.stringify(input.walkTime) : null,
        input.driveTime ? JSON.stringify(input.driveTime) : null,
        JSON.stringify(input.transportMode),
        input.latitude,
        input.longitude,
        input.mapsUrl,
        input.imageUrl,
        galleryJson,
        linkedToursJson,
        input.isActive ? 1 : 0,
        input.sortOrder,
        input.id,
      ]
    );
    return input.id;
  }

  await db.execute(
    `INSERT INTO aswan_attractions (
      id, slug, category, show_in_nearby, show_in_attractions,
      names_json, short_descriptions_json, descriptions_json, alt_texts_json,
      distance_label, distance_km, is_indicative,
      walk_time_json, drive_time_json, transport_mode_json,
      latitude, longitude, maps_url, image_url, gallery_json, linked_tour_slugs_json,
      is_active, sort_order
    ) VALUES (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23
    )`,
    [
      id,
      input.slug,
      input.category,
      input.showInNearby ? 1 : 0,
      input.showInAttractions ? 1 : 0,
      JSON.stringify(input.names),
      JSON.stringify(input.shortDescriptions),
      JSON.stringify(input.descriptions),
      JSON.stringify(input.altTexts),
      input.distanceLabel,
      input.distanceKm,
      input.isIndicative ? 1 : 0,
      input.walkTime ? JSON.stringify(input.walkTime) : null,
      input.driveTime ? JSON.stringify(input.driveTime) : null,
      JSON.stringify(input.transportMode),
      input.latitude,
      input.longitude,
      input.mapsUrl,
      input.imageUrl,
      galleryJson,
      linkedToursJson,
      input.isActive ? 1 : 0,
      input.sortOrder,
    ]
  );

  return id;
}

export async function deleteAttraction(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM aswan_attractions WHERE id = $1", [id]);
}
