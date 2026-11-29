import { jsonOk } from "@/lib/api-utils";
import { getCurrentStaff } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentStaff();
  return jsonOk({ user });
}
