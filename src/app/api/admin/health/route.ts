import { z } from "zod";
import {
  getLatestHealthScan,
  listImprovementTasks,
  runWebsiteHealthScan,
  updateImprovementTask,
} from "@/features/admin/health-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";

export async function GET() {
  try {
    await requireStaffPermission("health:view");
    const [report, tasks] = await Promise.all([
      getLatestHealthScan(),
      listImprovementTasks(),
    ]);
    return jsonOk({ report, tasks });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST() {
  try {
    const staff = await requireStaffPermission("health:view");
    const result = await runWebsiteHealthScan(staff);
    return jsonOk(result, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaffPermission("health:approve");
    const body = z
      .object({
        taskId: z.string().min(1),
        status: z.enum([
          "pending_approval",
          "approved",
          "implemented",
          "verified",
          "rejected",
        ]),
        resolutionNotes: z.string().max(1000).nullable().optional(),
      })
      .parse(await request.json());

    await updateImprovementTask(body.taskId, staff, {
      status: body.status,
      resolutionNotes: body.resolutionNotes,
    });

    const tasks = await listImprovementTasks();
    return jsonOk({ tasks });
  } catch (err) {
    return jsonError(err);
  }
}
