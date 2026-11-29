import {
  getDashboardOverviewStats,
  listAuditLogs,
} from "@/features/admin/content-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const staff = await requireStaffPermission("dashboard:view");
    const url = new URL(request.url);
    if (url.searchParams.get("logs") === "true") {
      await requireStaffPermission("audit:view");
      const logs = await listAuditLogs(80);
      return jsonOk({ logs });
    }
    const stats = await getDashboardOverviewStats();
    return jsonOk({ stats, staff });
  } catch (err) {
    return jsonError(err);
  }
}
