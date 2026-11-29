import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { createSessionCookie, verifyPassword } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import type { UserRole } from "@/types/hotel";

const loginSchema = z.object({
  email: z.string().trim().min(2).max(120),
  password: z.string().min(6),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rl = checkRateLimit(`login:${ip}`, 15, 60_000 * 15);
    if (!rl.allowed) {
      return jsonError(
        new Error("Too many login attempts. Please wait 15 minutes."),
        429
      );
    }

    const body = loginSchema.parse(await request.json());
    const db = await getDb();
    const identifier = body.email.trim();
    const user = await db.queryOne<{
      id: string;
      email: string;
      full_name: string;
      password_hash: string;
      role: UserRole;
      is_active: number | boolean;
    }>(
      "SELECT * FROM users WHERE LOWER(email) = LOWER($1) OR LOWER(full_name) = LOWER($1)",
      [identifier]
    );

    if (!user || !Boolean(user.is_active) || !verifyPassword(body.password, user.password_hash)) {
      return jsonError(new Error("Invalid username/email or password"), 401);
    }

    await db.execute(
      "UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1",
      [user.id]
    );
    await createSessionCookie(user.id, user.role);
    await recordAuditLog(
      db,
      { id: user.id, email: user.email, role: user.role },
      "auth.login",
      "user",
      user.id
    );

    return jsonOk({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role,
      },
    });
  } catch (err) {
    return jsonError(err, 401);
  }
}
