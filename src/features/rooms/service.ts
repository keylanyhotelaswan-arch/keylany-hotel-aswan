import crypto from "node:crypto";
import { HOTEL_UNIT_DISTRIBUTION } from "@/config/room-inventory";
import { PricingValidationError } from "@/features/pricing/calculator";
import { getDb } from "@/lib/db";
import type { LocalizedText, RoomImage, RoomType } from "@/types/hotel";

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface RoomRow {
  id: string;
  slug: string;
  sort_order: number;
  is_active: number | boolean;
  physical_inventory: number;
  max_adults: number;
  max_children: number;
  max_occupancy: number;
  allow_couple_shared_bed?: number | boolean;
  size_sqm: number | null;
  names_json: string;
  short_descriptions_json: string;
  descriptions_json: string;
  bed_configs_json: string;
  facilities_json: string;
  default_price_egp: number;
  default_price_usd: number;
  group_discount_pct?: number;
  extra_guest_fee_egp?: number;
  extra_guest_fee_usd?: number;
}

interface RoomImageRow {
  id: string;
  room_type_id: string;
  image_url: string;
  alt_json: string;
  is_primary: number | boolean;
  sort_order: number;
  is_placeholder: number | boolean;
}

function mergeRoomLocaleField(
  raw: LocalizedText,
  invValues: LocalizedText | undefined,
  forceOverride: boolean
): LocalizedText {
  const pick = (k: keyof LocalizedText, fb: string) =>
    forceOverride ? invValues?.[k] || raw[k] || fb : raw[k] || invValues?.[k] || fb;
  const baseEn = pick("en", raw.ar || "");
  return {
    ar: pick("ar", baseEn),
    en: baseEn,
    it: pick("it", baseEn),
    es: pick("es", baseEn),
    fr: pick("fr", baseEn),
    de: pick("de", baseEn),
    ru: pick("ru", baseEn),
    zh: pick("zh", baseEn),
    ja: pick("ja", baseEn),
  };
}

function mapRoomRow(row: RoomRow, images: RoomImage[]): RoomType {
  const emptyLoc: LocalizedText = { ar: "", en: "", it: "", es: "" };
  const invMatch = HOTEL_UNIT_DISTRIBUTION.find((u) => u.dbRoomSlug === row.slug);
  const isSingleStandardized = row.slug === "single-room";
  const rawNames = parseJson<LocalizedText>(row.names_json, emptyLoc);
  const rawShort = parseJson<LocalizedText>(row.short_descriptions_json, emptyLoc);
  const rawDesc = parseJson<LocalizedText>(row.descriptions_json, emptyLoc);
  const rawBeds = parseJson<LocalizedText>(row.bed_configs_json, emptyLoc);

  return {
    id: row.id,
    slug: row.slug,
    sortOrder: Number(row.sort_order),
    isActive: Boolean(row.is_active),
    physicalInventory: Number(row.physical_inventory),
    maxAdults: Number(row.max_adults),
    maxChildren: Number(row.max_children),
    maxOccupancy: Number(row.max_occupancy),
    allowCoupleSharedBed: Boolean(row.allow_couple_shared_bed),
    sizeSqm: row.size_sqm !== null ? Number(row.size_sqm) : null,
    names: mergeRoomLocaleField(rawNames, invMatch?.names, isSingleStandardized),
    shortDescriptions: mergeRoomLocaleField(rawShort, invMatch?.descriptions, isSingleStandardized),
    descriptions: mergeRoomLocaleField(rawDesc, invMatch?.descriptions, isSingleStandardized),
    bedConfigs: mergeRoomLocaleField(rawBeds, invMatch?.bedSummary, isSingleStandardized),
    facilities: parseJson<string[]>(row.facilities_json, []),
    defaultPriceEgp: Number(row.default_price_egp),
    defaultPriceUsd: Number(row.default_price_usd),
    groupDiscountPct: Number(row.group_discount_pct ?? 0),
    extraGuestFeeEgp: Number(row.extra_guest_fee_egp ?? 0),
    extraGuestFeeUsd: Number(row.extra_guest_fee_usd ?? 0),
    images,
  };
}

export async function listRooms(activeOnly = false): Promise<RoomType[]> {
  const db = await getDb();
  const rows = await db.query<RoomRow>(
    `SELECT * FROM room_types ${activeOnly ? "WHERE is_active = 1" : ""} ORDER BY sort_order ASC, id ASC`
  );
  const imageRows = await db.query<RoomImageRow>(
    `SELECT * FROM room_images ORDER BY is_primary DESC, sort_order ASC, created_at ASC`
  );

  const imagesByRoom = new Map<string, RoomImage[]>();
  const emptyLoc: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };
  for (const img of imageRows) {
    const list = imagesByRoom.get(img.room_type_id) ?? [];
    list.push({
      id: img.id,
      roomTypeId: img.room_type_id,
      imageUrl: img.image_url,
      alt: parseJson<LocalizedText>(img.alt_json, emptyLoc),
      isPrimary: Boolean(img.is_primary),
      sortOrder: Number(img.sort_order),
      isPlaceholder: Boolean(img.is_placeholder),
    });
    imagesByRoom.set(img.room_type_id, list);
  }

  return rows.map((row) => mapRoomRow(row, imagesByRoom.get(row.id) ?? []));
}

export async function getRoomBySlug(slug: string): Promise<RoomType | null> {
  const rooms = await listRooms(false);
  return rooms.find((r) => r.slug === slug) ?? null;
}

export async function getRoomById(id: string): Promise<RoomType | null> {
  const rooms = await listRooms(false);
  return rooms.find((r) => r.id === id) ?? null;
}

export async function saveRoom(input: {
  id?: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
  physicalInventory: number;
  maxAdults: number;
  maxChildren: number;
  maxOccupancy: number;
  allowCoupleSharedBed?: boolean;
  sizeSqm: number | null;
  names: LocalizedText;
  shortDescriptions: LocalizedText;
  descriptions: LocalizedText;
  bedConfigs: LocalizedText;
  facilities: string[];
  defaultPriceEgp: number;
  defaultPriceUsd: number;
  groupDiscountPct?: number;
}): Promise<string> {
  const db = await getDb();
  const roomId = input.id || `room_${crypto.randomUUID().slice(0, 8)}`;
  const normalizedSlug = input.slug
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (normalizedSlug.length < 2) {
    throw new PricingValidationError(
      "Room slug must contain at least 2 English letters or numbers."
    );
  }
  const safeMaxOccupancy = Math.max(input.maxOccupancy, input.maxAdults);
  const safeDiscount = Math.max(0, Math.min(50, Number(input.groupDiscountPct ?? 0)));

  await db.transaction(async (tx) => {
    const slugConflict = await tx.queryOne<{ id: string }>(
      "SELECT id FROM room_types WHERE slug = $1 AND id <> $2",
      [normalizedSlug, roomId]
    );
    if (slugConflict) {
      throw new PricingValidationError(
        `A room category with slug "${normalizedSlug}" already exists.`
      );
    }

    if (input.id) {
      await tx.execute(
        `UPDATE room_types
         SET slug = $1, sort_order = $2, is_active = $3, physical_inventory = $4,
             max_adults = $5, max_children = $6, max_occupancy = $7, allow_couple_shared_bed = $8, size_sqm = $9,
             names_json = $10, short_descriptions_json = $11, descriptions_json = $12,
             bed_configs_json = $13, facilities_json = $14, default_price_egp = $15,
             default_price_usd = $16, group_discount_pct = $17, updated_at = CURRENT_TIMESTAMP
         WHERE id = $18`,
        [
          normalizedSlug,
          input.sortOrder,
          input.isActive ? 1 : 0,
          input.physicalInventory,
          input.maxAdults,
          input.maxChildren,
          safeMaxOccupancy,
          input.allowCoupleSharedBed ? 1 : 0,
          input.sizeSqm,
          JSON.stringify(input.names),
          JSON.stringify(input.shortDescriptions),
          JSON.stringify(input.descriptions),
          JSON.stringify(input.bedConfigs),
          JSON.stringify(input.facilities),
          input.defaultPriceEgp,
          input.defaultPriceUsd,
          safeDiscount,
          roomId,
        ]
      );
    } else {
      await tx.execute(
        `INSERT INTO room_types (
          id, slug, sort_order, is_active, physical_inventory, max_adults, max_children,
          max_occupancy, allow_couple_shared_bed, size_sqm, names_json, short_descriptions_json, descriptions_json,
          bed_configs_json, facilities_json, default_price_egp, default_price_usd, group_discount_pct
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)`,
        [
          roomId,
          normalizedSlug,
          input.sortOrder,
          input.isActive ? 1 : 0,
          input.physicalInventory,
          input.maxAdults,
          input.maxChildren,
          safeMaxOccupancy,
          input.allowCoupleSharedBed ? 1 : 0,
          input.sizeSqm,
          JSON.stringify(input.names),
          JSON.stringify(input.shortDescriptions),
          JSON.stringify(input.descriptions),
          JSON.stringify(input.bedConfigs),
          JSON.stringify(input.facilities),
          input.defaultPriceEgp,
          input.defaultPriceUsd,
          safeDiscount,
        ]
      );

      await tx.execute(
        `INSERT INTO room_images (id, room_type_id, image_url, alt_json, is_primary, sort_order, is_placeholder)
         VALUES ($1,$2,$3,$4,1,1,1)`,
        [
          `img_${roomId}_default`,
          roomId,
          "/images/rooms/room-placeholder.svg",
          JSON.stringify(input.names),
        ]
      );
    }
  });

  return roomId;
}

export async function updateRoomInventory(
  roomId: string,
  physicalInventory: number
): Promise<number> {
  const db = await getDb();
  const safeCount = Math.max(0, Math.min(200, Math.floor(physicalInventory)));
  await db.execute(
    `UPDATE room_types SET physical_inventory = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [safeCount, roomId]
  );
  return safeCount;
}

export async function deleteRoom(roomId: string): Promise<void> {
  const db = await getDb();
  const bookingCount = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM booking_requests WHERE room_type_id = $1",
    [roomId]
  );
  if (Number(bookingCount?.count ?? 0) > 0) {
    throw new Error(
      "Cannot delete a room category that has existing booking requests. Disable it instead."
    );
  }
  await db.execute("DELETE FROM room_types WHERE id = $1", [roomId]);
}

export async function addRoomImage(params: {
  roomTypeId: string;
  imageUrl: string;
  alt: LocalizedText;
  isPrimary?: boolean;
  isPlaceholder?: boolean;
}): Promise<string> {
  const db = await getDb();
  const imgId = `rimg_${crypto.randomUUID().slice(0, 8)}`;

  await db.transaction(async (tx) => {
    if (params.isPrimary) {
      await tx.execute(
        "UPDATE room_images SET is_primary = 0 WHERE room_type_id = $1",
        [params.roomTypeId]
      );
    }
    const maxOrder = await tx.queryOne<{ max_order: number | null }>(
      "SELECT MAX(sort_order) as max_order FROM room_images WHERE room_type_id = $1",
      [params.roomTypeId]
    );
    const nextOrder = Number(maxOrder?.max_order ?? 0) + 1;
    await tx.execute(
      `INSERT INTO room_images (id, room_type_id, image_url, alt_json, is_primary, sort_order, is_placeholder)
       VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [
        imgId,
        params.roomTypeId,
        params.imageUrl,
        JSON.stringify(params.alt),
        params.isPrimary ? 1 : 0,
        nextOrder,
        params.isPlaceholder ? 1 : 0,
      ]
    );
  });

  return imgId;
}

export async function updateRoomImagesOrder(
  roomTypeId: string,
  orderedImageIds: string[],
  primaryImageId?: string
): Promise<void> {
  const db = await getDb();
  await db.transaction(async (tx) => {
    if (primaryImageId) {
      await tx.execute(
        "UPDATE room_images SET is_primary = 0 WHERE room_type_id = $1",
        [roomTypeId]
      );
      await tx.execute(
        "UPDATE room_images SET is_primary = 1 WHERE id = $1 AND room_type_id = $2",
        [primaryImageId, roomTypeId]
      );
    }
    for (let i = 0; i < orderedImageIds.length; i++) {
      await tx.execute(
        "UPDATE room_images SET sort_order = $1 WHERE id = $2 AND room_type_id = $3",
        [i + 1, orderedImageIds[i], roomTypeId]
      );
    }
  });
}

export async function deleteRoomImage(imageId: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM room_images WHERE id = $1", [imageId]);
}
