import { cookies } from "next/headers";
import { z } from "zod";
import { LOCALE_COOKIE, normalizeLocale } from "@/features/localization/server";
import { jsonError, jsonOk } from "@/lib/api-utils";

const schema = z.object({
  locale: z.enum(["ar", "en", "it", "es", "fr", "de", "ru", "zh", "ja"]),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await request.json());
    const locale = normalizeLocale(body.locale);
    const store = await cookies();
    store.set(LOCALE_COOKIE, locale, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return jsonOk({ locale });
  } catch (err) {
    return jsonError(err);
  }
}
