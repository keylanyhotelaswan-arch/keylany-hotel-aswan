import crypto from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import {
  hasPermission,
  hasStaffPermission,
  type Permission,
} from "@/lib/permissions";
import type { StaffUser, UserRole } from "@/types/hotel";

export { hasPermission, hasStaffPermission, type Permission };

const SESSION_COOKIE = "keylany_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be set in production");
  }
  return "dev-only-keylany-hotel-aswan-secret-change-in-prod";
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, hashHex] = parts;
  const expectedBuffer = Buffer.from(hashHex, "hex");
  const actualBuffer = crypto.scryptSync(password, salt, 64);
  if (expectedBuffer.length !== actualBuffer.length) return false;
  return crypto.timingSafeEqual(expectedBuffer, actualBuffer);
}

interface SessionPayload {
  userId: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(body)
    .digest("base64url");
  return `${body}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getAuthSecret())
    .update(body)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString("utf8")
    ) as SessionPayload;
    if (!parsed.userId || !parsed.role || typeof parsed.exp !== "number") {
      return null;
    }
    if (Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export async function createSessionCookie(userId: string, role: UserRole): Promise<void> {
  const token = signSessionToken({
    userId,
    role,
    exp: Date.now() + SESSION_TTL_MS,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://") ?? false,
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}

export async function getCurrentStaff(): Promise<StaffUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const payload = verifySessionToken(token);
  if (!payload) return null;

  const db = await getDb();
  const row = await db.queryOne<{
    id: string;
    email: string;
    full_name: string;
    role: UserRole;
    is_active: number | boolean;
    permissions_json?: string | null;
    last_login_at: string | null;
    created_at: string;
  }>(
    "SELECT id, email, full_name, role, is_active, permissions_json, last_login_at, created_at FROM users WHERE id = $1",
    [payload.userId]
  );

  if (!row || !Boolean(row.is_active)) {
    return null;
  }

  let customPermissions: string[] | null = null;
  if (row.permissions_json) {
    try {
      const parsed = JSON.parse(row.permissions_json);
      if (Array.isArray(parsed)) customPermissions = parsed;
    } catch {
      customPermissions = null;
    }
  }

  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    isActive: Boolean(row.is_active),
    customPermissions,
    lastLoginAt: row.last_login_at,
    createdAt: row.created_at,
  };
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status = 401) {
    super(message);
    this.status = status;
  }
}

export async function requireStaffPermission(permission: Permission): Promise<StaffUser> {
  const user = await getCurrentStaff();
  if (!user) {
    throw new AuthError("Authentication required", 401);
  }
  if (!hasStaffPermission(user, permission)) {
    throw new AuthError("Insufficient permissions for this action", 403);
  }
  return user;
}
