import type { StaffUser, UserRole } from "@/types/hotel";

export type Permission =
  | "dashboard:view"
  | "bookings:view"
  | "bookings:manage"
  | "bookings:confirm_deposit"
  | "inventory:view"
  | "inventory:manage"
  | "rooms:view"
  | "rooms:manage"
  | "pricing:view"
  | "pricing:manage"
  | "tours:manage"
  | "content:manage"
  | "content:publish"
  | "gallery:manage"
  | "seo:manage"
  | "reports:view"
  | "health:view"
  | "health:approve"
  | "settings:manage"
  | "users:manage"
  | "audit:view";

export const ALL_PERMISSIONS: Permission[] = [
  "dashboard:view",
  "bookings:view",
  "bookings:manage",
  "bookings:confirm_deposit",
  "inventory:view",
  "inventory:manage",
  "rooms:view",
  "rooms:manage",
  "pricing:view",
  "pricing:manage",
  "tours:manage",
  "content:manage",
  "content:publish",
  "gallery:manage",
  "seo:manage",
  "reports:view",
  "health:view",
  "health:approve",
  "settings:manage",
  "users:manage",
  "audit:view",
];

const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  super_admin: [...ALL_PERMISSIONS],
  manager: [
    "dashboard:view",
    "bookings:view",
    "bookings:manage",
    "bookings:confirm_deposit",
    "inventory:view",
    "inventory:manage",
    "rooms:view",
    "rooms:manage",
    "pricing:view",
    "pricing:manage",
    "tours:manage",
    "content:manage",
    "content:publish",
    "gallery:manage",
    "seo:manage",
    "reports:view",
    "health:view",
    "health:approve",
    "audit:view",
  ],
  reception_staff: [
    "dashboard:view",
    "bookings:view",
    "bookings:manage",
    "bookings:confirm_deposit",
    "inventory:view",
    "inventory:manage",
    "rooms:view",
    "pricing:view",
  ],
  reservations_staff: [
    "dashboard:view",
    "bookings:view",
    "bookings:manage",
    "bookings:confirm_deposit",
    "inventory:view",
    "inventory:manage",
    "rooms:view",
    "pricing:view",
    "tours:manage",
  ],
  accounting_staff: [
    "dashboard:view",
    "bookings:view",
    "bookings:confirm_deposit",
    "pricing:view",
    "reports:view",
    "audit:view",
  ],
  marketing_staff: [
    "dashboard:view",
    "rooms:view",
    "tours:manage",
    "content:manage",
    "gallery:manage",
    "seo:manage",
    "reports:view",
    "health:view",
  ],
  maintenance_staff: [
    "dashboard:view",
    "rooms:view",
    "inventory:view",
    "inventory:manage",
  ],
  content_editor: [
    "dashboard:view",
    "rooms:view",
    "rooms:manage",
    "tours:manage",
    "content:manage",
    "gallery:manage",
    "seo:manage",
    "health:view",
  ],
};

export function hasPermission(role: UserRole, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasStaffPermission(
  staff: Pick<StaffUser, "role" | "customPermissions">,
  permission: Permission
): boolean {
  if (
    Array.isArray(staff.customPermissions) &&
    staff.customPermissions.includes(permission)
  ) {
    return true;
  }
  return hasPermission(staff.role, permission);
}
