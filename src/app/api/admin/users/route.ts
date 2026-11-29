import { z } from "zod";
import {
  createStaffUser,
  listStaffUsers,
  updateStaffUser,
} from "@/features/admin/content-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";

import { ALL_USER_ROLES } from "@/types/hotel";

const roles = ALL_USER_ROLES as [
  "super_admin",
  "manager",
  "reception_staff",
  "reservations_staff",
  "accounting_staff",
  "marketing_staff",
  "maintenance_staff",
  "content_editor",
];

export async function GET() {
  try {
    await requireStaffPermission("users:manage");
    const users = await listStaffUsers();
    return jsonOk({ users });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("users:manage");
    const body = z
      .object({
        email: z.string().email(),
        fullName: z.string().min(2).max(120),
        password: z.string().min(8).max(128),
        role: z.enum(roles),
        customPermissions: z.array(z.string()).nullable().optional(),
      })
      .parse(await request.json());

    const id = await createStaffUser(body);
    const db = await getDb();
    await recordAuditLog(db, staff, "user.create", "user", id, {
      email: body.email,
      role: body.role,
    });
    return jsonOk({ id }, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaffPermission("users:manage");
    const body = z
      .object({
        id: z.string().min(1),
        role: z.enum(roles).optional(),
        isActive: z.boolean().optional(),
        password: z.string().min(8).max(128).optional(),
        customPermissions: z.array(z.string()).nullable().optional(),
      })
      .parse(await request.json());

    await updateStaffUser(body.id, {
      role: body.role,
      isActive: body.isActive,
      password: body.password,
      customPermissions: body.customPermissions,
    });
    const db = await getDb();
    await recordAuditLog(db, staff, "user.update", "user", body.id, {
      role: body.role,
      isActive: body.isActive,
    });
    return jsonOk({ updated: true });
  } catch (err) {
    return jsonError(err);
  }
}
