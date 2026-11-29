import crypto from "node:crypto";
import { DEFAULT_HOTEL_PROFILE } from "@/config/hotel";
import { hashPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type {
  AuditLogEntry,
  FaqItem,
  GalleryImage,
  HotelProfileSettings,
  LocalizedText,
  StaffUser,
  UserRole,
} from "@/types/hotel";

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getHotelProfile(): Promise<HotelProfileSettings> {
  const db = await getDb();
  const row = await db.queryOne<{ value_json: string }>(
    "SELECT value_json FROM site_settings WHERE key = 'hotel_profile'"
  );
  if (!row) return DEFAULT_HOTEL_PROFILE;
  return {
    ...DEFAULT_HOTEL_PROFILE,
    ...parseJson<Partial<HotelProfileSettings>>(row.value_json, {}),
  };
}

export async function saveHotelProfile(
  profile: HotelProfileSettings,
  updatedBy: string
): Promise<void> {
  const db = await getDb();
  await db.execute(
    `INSERT INTO site_settings (key, value_json, updated_by, updated_at)
     VALUES ('hotel_profile', $1, $2, CURRENT_TIMESTAMP)
     ON CONFLICT (key) DO UPDATE SET
       value_json = EXCLUDED.value_json,
       updated_by = EXCLUDED.updated_by,
       updated_at = CURRENT_TIMESTAMP`,
    [JSON.stringify(profile), updatedBy]
  );
}

export async function listGalleryImages(
  activeOnly = false
): Promise<GalleryImage[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    category: GalleryImage["category"];
    image_url: string;
    title_json: string;
    alt_json: string;
    is_placeholder: number | boolean;
    is_active: number | boolean;
    sort_order: number;
  }>(
    `SELECT * FROM gallery_images ${activeOnly ? "WHERE is_active = 1" : ""} ORDER BY sort_order ASC, created_at DESC`
  );
  const emptyLoc: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };
  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    imageUrl: r.image_url,
    title: parseJson<LocalizedText>(r.title_json, emptyLoc),
    alt: parseJson<LocalizedText>(r.alt_json, emptyLoc),
    isPlaceholder: Boolean(r.is_placeholder),
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order),
  }));
}

export async function addGalleryImage(input: {
  category: GalleryImage["category"];
  imageUrl: string;
  title: LocalizedText;
  alt: LocalizedText;
  isPlaceholder?: boolean;
  sortOrder?: number;
}): Promise<string> {
  const db = await getDb();
  const id = `gal_${crypto.randomUUID().slice(0, 8)}`;
  await db.execute(
    `INSERT INTO gallery_images (id, category, image_url, title_json, alt_json, is_placeholder, is_active, sort_order)
     VALUES ($1,$2,$3,$4,$5,$6,1,$7)`,
    [
      id,
      input.category,
      input.imageUrl,
      JSON.stringify(input.title),
      JSON.stringify(input.alt),
      input.isPlaceholder ? 1 : 0,
      input.sortOrder ?? 10,
    ]
  );
  return id;
}

export async function updateGalleryImage(
  id: string,
  updates: {
    sortOrder?: number;
    isActive?: boolean;
    category?: GalleryImage["category"];
    title?: LocalizedText;
  }
): Promise<void> {
  const db = await getDb();
  const current = await db.queryOne<{
    sort_order: number;
    is_active: number | boolean;
    category: string;
    title_json: string;
  }>("SELECT * FROM gallery_images WHERE id = $1", [id]);
  if (!current) throw new Error("Gallery image not found");

  await db.execute(
    `UPDATE gallery_images SET sort_order = $1, is_active = $2, category = $3, title_json = $4 WHERE id = $5`,
    [
      updates.sortOrder ?? Number(current.sort_order),
      updates.isActive !== undefined
        ? updates.isActive
          ? 1
          : 0
        : Boolean(current.is_active)
          ? 1
          : 0,
      updates.category ?? current.category,
      updates.title ? JSON.stringify(updates.title) : current.title_json,
      id,
    ]
  );
}

export async function deleteGalleryImage(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM gallery_images WHERE id = $1", [id]);
}

export async function listFaqs(activeOnly = false): Promise<FaqItem[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    questions_json: string;
    answers_json: string;
    is_active: number | boolean;
    sort_order: number;
  }>(
    `SELECT * FROM faqs ${activeOnly ? "WHERE is_active = 1" : ""} ORDER BY sort_order ASC`
  );
  const emptyLoc: LocalizedText = { ar: "", en: "", de: "", fr: "", zh: "" };
  return rows.map((r) => ({
    id: r.id,
    questions: parseJson<LocalizedText>(r.questions_json, emptyLoc),
    answers: parseJson<LocalizedText>(r.answers_json, emptyLoc),
    isActive: Boolean(r.is_active),
    sortOrder: Number(r.sort_order),
  }));
}

export async function saveFaq(input: {
  id?: string;
  questions: LocalizedText;
  answers: LocalizedText;
  isActive: boolean;
  sortOrder: number;
}): Promise<string> {
  const db = await getDb();
  const id = input.id || `faq_${crypto.randomUUID().slice(0, 8)}`;
  if (input.id) {
    await db.execute(
      `UPDATE faqs SET questions_json = $1, answers_json = $2, is_active = $3, sort_order = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5`,
      [
        JSON.stringify(input.questions),
        JSON.stringify(input.answers),
        input.isActive ? 1 : 0,
        input.sortOrder,
        id,
      ]
    );
  } else {
    await db.execute(
      `INSERT INTO faqs (id, questions_json, answers_json, is_active, sort_order) VALUES ($1,$2,$3,$4,$5)`,
      [
        id,
        JSON.stringify(input.questions),
        JSON.stringify(input.answers),
        input.isActive ? 1 : 0,
        input.sortOrder,
      ]
    );
  }
  return id;
}

export async function deleteFaq(id: string): Promise<void> {
  const db = await getDb();
  await db.execute("DELETE FROM faqs WHERE id = $1", [id]);
}

export async function listStaffUsers(): Promise<StaffUser[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    email: string;
    full_name: string;
    role: UserRole;
    is_active: number | boolean;
    permissions_json?: string | null;
    last_login_at: string | null;
    created_at: string;
  }>(
    "SELECT id, email, full_name, role, is_active, permissions_json, last_login_at, created_at FROM users ORDER BY created_at ASC"
  );
  return rows.map((r) => ({
    id: r.id,
    email: r.email,
    fullName: r.full_name,
    role: r.role,
    isActive: Boolean(r.is_active),
    customPermissions: r.permissions_json
      ? parseJson<string[]>(r.permissions_json, [])
      : null,
    lastLoginAt: r.last_login_at,
    createdAt: r.created_at,
  }));
}

export async function createStaffUser(input: {
  email: string;
  fullName: string;
  password: string;
  role: UserRole;
  customPermissions?: string[] | null;
}): Promise<string> {
  const db = await getDb();
  const id = `usr_${crypto.randomUUID().slice(0, 8)}`;
  await db.execute(
    `INSERT INTO users (id, email, full_name, password_hash, role, is_active, permissions_json)
     VALUES ($1,$2,$3,$4,$5,1,$6)`,
    [
      id,
      input.email.toLowerCase().trim(),
      input.fullName.trim(),
      hashPassword(input.password),
      input.role,
      input.customPermissions ? JSON.stringify(input.customPermissions) : null,
    ]
  );
  return id;
}

export async function updateStaffUser(
  userId: string,
  updates: {
    role?: UserRole;
    isActive?: boolean;
    password?: string;
    customPermissions?: string[] | null;
  }
): Promise<void> {
  const db = await getDb();
  const current = await db.queryOne<{
    role: UserRole;
    is_active: number | boolean;
    password_hash: string;
    permissions_json?: string | null;
  }>(
    "SELECT role, is_active, password_hash, permissions_json FROM users WHERE id = $1",
    [userId]
  );
  if (!current) throw new Error("User not found");

  const nextPermsJson =
    updates.customPermissions !== undefined
      ? updates.customPermissions
        ? JSON.stringify(updates.customPermissions)
        : null
      : (current.permissions_json ?? null);

  await db.execute(
    `UPDATE users SET role = $1, is_active = $2, password_hash = $3, permissions_json = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5`,
    [
      updates.role ?? current.role,
      updates.isActive !== undefined
        ? updates.isActive
          ? 1
          : 0
        : Boolean(current.is_active)
          ? 1
          : 0,
      updates.password ? hashPassword(updates.password) : current.password_hash,
      nextPermsJson,
      userId,
    ]
  );
}

export async function listAuditLogs(limit = 50): Promise<AuditLogEntry[]> {
  const db = await getDb();
  const rows = await db.query<{
    id: string;
    actor_id: string | null;
    actor_email: string | null;
    actor_role: string | null;
    action: string;
    entity_type: string;
    entity_id: string | null;
    details_json: string | null;
    created_at: string;
  }>(`SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ${Math.min(200, Math.max(1, limit))}`);

  return rows.map((r) => ({
    id: r.id,
    actorId: r.actor_id,
    actorEmail: r.actor_email,
    actorRole: r.actor_role,
    action: r.action,
    entityType: r.entity_type,
    entityId: r.entity_id,
    details: r.details_json ? parseJson<Record<string, unknown>>(r.details_json, {}) : null,
    createdAt: r.created_at,
  }));
}

export async function getDashboardOverviewStats(): Promise<{
  newRequests: number;
  pendingReview: number;
  confirmedCount: number;
  upcomingArrivals: number;
  upcomingDepartures: number;
  totalPhysicalRooms: number;
  occupiedTonight: number;
}> {
  const db = await getDb();
  const today = new Date().toISOString().slice(0, 10);
  const nextWeek = new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10);

  const newReq = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM booking_requests WHERE status = 'new_request'"
  );
  const pendingRev = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM booking_requests WHERE status IN ('under_review','available','awaiting_deposit','deposit_received')"
  );
  const confirmed = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM booking_requests WHERE status IN ('confirmed','checked_in')"
  );
  const arrivals = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM booking_requests WHERE status IN ('confirmed','checked_in') AND arrival_date >= $1 AND arrival_date <= $2",
    [today, nextWeek]
  );
  const departures = await db.queryOne<{ count: number }>(
    "SELECT COUNT(*) as count FROM booking_requests WHERE status IN ('confirmed','checked_in') AND departure_date >= $1 AND departure_date <= $2",
    [today, nextWeek]
  );
  const physical = await db.queryOne<{ total: number | null }>(
    "SELECT SUM(physical_inventory) as total FROM room_types WHERE is_active = 1"
  );
  const occupied = await db.queryOne<{ total: number | null }>(
    "SELECT SUM(rooms_count) as total FROM booking_requests WHERE status IN ('confirmed','checked_in') AND arrival_date <= $1 AND departure_date > $1",
    [today]
  );

  return {
    newRequests: Number(newReq?.count ?? 0),
    pendingReview: Number(pendingRev?.count ?? 0),
    confirmedCount: Number(confirmed?.count ?? 0),
    upcomingArrivals: Number(arrivals?.count ?? 0),
    upcomingDepartures: Number(departures?.count ?? 0),
    totalPhysicalRooms: Number(physical?.total ?? 0),
    occupiedTonight: Number(occupied?.total ?? 0),
  };
}
