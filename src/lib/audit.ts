import crypto from "node:crypto";
import type { DbAdapter } from "@/lib/db";
import type { StaffUser } from "@/types/hotel";

export async function recordAuditLog(
  db: DbAdapter,
  actor: Pick<StaffUser, "id" | "email" | "role"> | null,
  action: string,
  entityType: string,
  entityId: string | null,
  details?: Record<string, unknown>
): Promise<void> {
  await db.execute(
    `INSERT INTO audit_logs (id, actor_id, actor_email, actor_role, action, entity_type, entity_id, details_json)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      crypto.randomUUID(),
      actor?.id ?? null,
      actor?.email ?? null,
      actor?.role ?? null,
      action,
      entityType,
      entityId,
      details ? JSON.stringify(details) : null,
    ]
  );
}
