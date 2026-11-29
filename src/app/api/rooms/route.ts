import { listRooms } from "@/features/rooms/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { getCurrentStaff } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const includeInactive = url.searchParams.get("all") === "true";
    if (includeInactive) {
      const staff = await getCurrentStaff();
      if (!staff) {
        const rooms = await listRooms(true);
        return jsonOk({ rooms });
      }
      const rooms = await listRooms(false);
      return jsonOk({ rooms });
    }
    const rooms = await listRooms(true);
    return jsonOk({ rooms });
  } catch (err) {
    return jsonError(err, 500);
  }
}
