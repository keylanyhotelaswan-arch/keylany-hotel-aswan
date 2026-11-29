import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { addRoomImage } from "@/features/rooms/service";
import { recordAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import type {
  LocalizedText,
  MediaAsset,
  MediaAssetCategory,
  MediaPermissionStatus,
  MediaSourceType,
  StaffUser,
} from "@/types/hotel";

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function extractImageDimensions(
  buffer: Buffer,
  mimeType: string
): { width: number | null; height: number | null } {
  try {
    if (mimeType === "image/png" && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }
    if (mimeType === "image/jpeg" && buffer.length > 4) {
      let i = 2;
      while (i + 9 < buffer.length) {
        if (buffer[i] !== 0xff) break;
        const marker = buffer[i + 1];
        const segLen = buffer.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xc3) {
          return {
            height: buffer.readUInt16BE(i + 5),
            width: buffer.readUInt16BE(i + 7),
          };
        }
        if (segLen < 2) break;
        i += 2 + segLen;
      }
    }
    if (mimeType === "image/svg+xml") {
      const head = buffer.toString("utf8", 0, Math.min(buffer.length, 512));
      const vb = head.match(/viewBox=["'][\d.\s-]+?\s+[\d.\s-]+?\s+([\d.]+)\s+([\d.]+)["']/i);
      if (vb) {
        return { width: Math.round(Number(vb[1])), height: Math.round(Number(vb[2])) };
      }
    }
  } catch {
    // Ignore dimension parse errors
  }
  return { width: null, height: null };
}

interface MediaRow {
  id: string;
  category: MediaAssetCategory;
  room_type_id: string | null;
  image_url: string;
  title_json: string;
  alt_json: string;
  caption_json?: string | null;
  keywords_json?: string | null;
  seo_filename?: string | null;
  language?: string | null;
  source_type: MediaSourceType;
  source_url: string | null;
  width: number | null;
  height: number | null;
  file_size_bytes: number | null;
  mime_type: string | null;
  permission_status: MediaPermissionStatus;
  is_placeholder: number | boolean;
  is_active: number | boolean;
  sort_order: number;
  created_at: string;
}

function mapMediaRow(r: MediaRow): MediaAsset {
  const emptyLoc: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };
  return {
    id: r.id,
    category: r.category,
    roomTypeId: r.room_type_id,
    imageUrl: r.image_url,
    title: parseJson<LocalizedText>(r.title_json, emptyLoc),
    alt: parseJson<LocalizedText>(r.alt_json, emptyLoc),
    caption: r.caption_json ? parseJson<LocalizedText>(r.caption_json, emptyLoc) : emptyLoc,
    keywords: r.keywords_json ? parseJson<LocalizedText>(r.keywords_json, emptyLoc) : emptyLoc,
    seoFilename: r.seo_filename ?? null,
    language: r.language ?? "all",
    sourceType: r.source_type,
    sourceUrl: r.source_url,
    width: r.width !== null ? Number(r.width) : null,
    height: r.height !== null ? Number(r.height) : null,
    fileSizeBytes: r.file_size_bytes !== null ? Number(r.file_size_bytes) : null,
    mimeType: r.mime_type,
    permissionStatus: r.permission_status,
    isPlaceholder: Boolean(r.is_placeholder),
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order),
    createdAt: r.created_at,
  };
}

export async function listMediaAssets(filters?: {
  category?: string;
  permissionStatus?: string;
  search?: string;
}): Promise<MediaAsset[]> {
  const db = await getDb();
  const conditions: string[] = [];
  const params: string[] = [];

  if (filters?.category && filters.category !== "all") {
    params.push(filters.category);
    conditions.push(`category = $${params.length}`);
  }
  if (filters?.permissionStatus && filters.permissionStatus !== "all") {
    params.push(filters.permissionStatus);
    conditions.push(`permission_status = $${params.length}`);
  }
  if (filters?.search && filters.search.trim()) {
    const q = `%${filters.search.trim().toLowerCase()}%`;
    params.push(q);
    conditions.push(
      `(LOWER(title_json) LIKE $${params.length} OR LOWER(alt_json) LIKE $${params.length})`
    );
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
  const rows = await db.query<MediaRow>(
    `SELECT * FROM media_assets ${where} ORDER BY sort_order ASC, created_at DESC`,
    params
  );
  return rows.map(mapMediaRow);
}

export async function createMediaAssetRecord(
  input: {
    category: MediaAssetCategory;
    roomTypeId?: string | null;
    imageUrl: string;
    title: LocalizedText;
    alt: LocalizedText;
    caption?: LocalizedText;
    keywords?: LocalizedText;
    seoFilename?: string | null;
    language?: string | null;
    sourceType: MediaSourceType;
    sourceUrl?: string | null;
    width?: number | null;
    height?: number | null;
    fileSizeBytes?: number | null;
    mimeType?: string | null;
    permissionStatus: MediaPermissionStatus;
    isPlaceholder?: boolean;
    assignAsPrimaryRoomPhoto?: boolean;
  },
  actor: StaffUser
): Promise<MediaAsset> {
  const db = await getDb();
  const id = `med_${crypto.randomUUID().slice(0, 8)}`;

  const emptyLoc: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };
  await db.execute(
    `INSERT INTO media_assets (
      id, category, room_type_id, image_url, title_json, alt_json,
      caption_json, keywords_json, seo_filename, language,
      source_type, source_url, width, height, file_size_bytes, mime_type,
      permission_status, is_placeholder, is_active, sort_order, uploaded_by
    ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,1,10,$19)`,
    [
      id,
      input.category,
      input.roomTypeId ?? null,
      input.imageUrl,
      JSON.stringify(input.title),
      JSON.stringify(input.alt),
      JSON.stringify(input.caption ?? emptyLoc),
      JSON.stringify(input.keywords ?? emptyLoc),
      input.seoFilename ?? null,
      input.language ?? "all",
      input.sourceType,
      input.sourceUrl ?? null,
      input.width ?? null,
      input.height ?? null,
      input.fileSizeBytes ?? null,
      input.mimeType ?? null,
      input.permissionStatus,
      input.isPlaceholder ? 1 : 0,
      actor.id,
    ]
  );

  // Only approved photographs may be published to room_images
  if (input.roomTypeId && input.permissionStatus === "approved") {
    await addRoomImage({
      roomTypeId: input.roomTypeId,
      imageUrl: input.imageUrl,
      alt: input.alt,
      isPrimary: Boolean(input.assignAsPrimaryRoomPhoto),
      isPlaceholder: Boolean(input.isPlaceholder),
    });
  }

  await recordAuditLog(db, actor, "media_asset.create", "media_asset", id, {
    category: input.category,
    permissionStatus: input.permissionStatus,
    roomTypeId: input.roomTypeId,
  });

  const created = await db.queryOne<MediaRow>(
    "SELECT * FROM media_assets WHERE id = $1",
    [id]
  );
  if (!created) throw new Error("Failed to load created media asset");
  return mapMediaRow(created);
}

export async function updateMediaAssetRecord(
  id: string,
  updates: {
    category?: MediaAssetCategory;
    roomTypeId?: string | null;
    title?: LocalizedText;
    alt?: LocalizedText;
    caption?: LocalizedText;
    keywords?: LocalizedText;
    seoFilename?: string | null;
    language?: string | null;
    permissionStatus?: MediaPermissionStatus;
    sortOrder?: number;
    assignToRoomPrimary?: boolean;
  },
  actor: StaffUser
): Promise<MediaAsset> {
  const db = await getDb();
  const current = await db.queryOne<MediaRow>(
    "SELECT * FROM media_assets WHERE id = $1",
    [id]
  );
  if (!current) throw new Error("Media asset not found");

  const nextCategory = updates.category ?? current.category;
  const nextRoomId =
    updates.roomTypeId !== undefined ? updates.roomTypeId : current.room_type_id;
  const nextPermission = updates.permissionStatus ?? current.permission_status;
  const nextTitle = updates.title ? JSON.stringify(updates.title) : current.title_json;
  const nextAlt = updates.alt ? JSON.stringify(updates.alt) : current.alt_json;
  const nextCaption = updates.caption
    ? JSON.stringify(updates.caption)
    : (current.caption_json ?? "{}");
  const nextKeywords = updates.keywords
    ? JSON.stringify(updates.keywords)
    : (current.keywords_json ?? "{}");
  const nextSeoFilename =
    updates.seoFilename !== undefined ? updates.seoFilename : (current.seo_filename ?? null);
  const nextLanguage =
    updates.language !== undefined ? updates.language : (current.language ?? "all");
  const nextSort = updates.sortOrder ?? Number(current.sort_order);

  await db.execute(
    `UPDATE media_assets
     SET category = $1, room_type_id = $2, title_json = $3, alt_json = $4,
         caption_json = $5, keywords_json = $6, seo_filename = $7, language = $8,
         permission_status = $9, sort_order = $10, updated_at = CURRENT_TIMESTAMP
     WHERE id = $11`,
    [
      nextCategory,
      nextRoomId,
      nextTitle,
      nextAlt,
      nextCaption,
      nextKeywords,
      nextSeoFilename,
      nextLanguage,
      nextPermission,
      nextSort,
      id,
    ]
  );

  if (updates.assignToRoomPrimary && nextRoomId) {
    if (nextPermission !== "approved") {
      throw new Error(
        "Unapproved images cannot be published commercially as a room photograph. Approve permission first."
      );
    }
    await addRoomImage({
      roomTypeId: nextRoomId,
      imageUrl: current.image_url,
      alt: parseJson<LocalizedText>(nextAlt, { ar: "", en: "", de: "", fr: "", zh: "" }),
      isPrimary: true,
      isPlaceholder: Boolean(current.is_placeholder),
    });
  }

  await recordAuditLog(db, actor, "media_asset.update", "media_asset", id, {
    permissionStatus: nextPermission,
    roomTypeId: nextRoomId,
  });

  const updated = await db.queryOne<MediaRow>(
    "SELECT * FROM media_assets WHERE id = $1",
    [id]
  );
  if (!updated) throw new Error("Media asset missing after update");
  return mapMediaRow(updated);
}

export async function deleteMediaAssetRecord(
  id: string,
  actor: StaffUser
): Promise<void> {
  const db = await getDb();
  const row = await db.queryOne<MediaRow>(
    "SELECT * FROM media_assets WHERE id = $1",
    [id]
  );
  if (!row) return;

  await db.execute("DELETE FROM media_assets WHERE id = $1", [id]);
  if (row.image_url.startsWith("/images/uploads/")) {
    const abs = path.join(process.cwd(), "public", row.image_url.replace(/^\/+/, ""));
    if (fs.existsSync(abs)) {
      try {
        fs.unlinkSync(abs);
      } catch {
        // Ignore file delete lock
      }
    }
  }
  await recordAuditLog(db, actor, "media_asset.delete", "media_asset", id, {
    imageUrl: row.image_url,
  });
}
