import { z } from "zod";
import {
  listSiteContentVersions,
  publishSiteContentVersion,
  saveContentDraft,
} from "@/features/admin/cms-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";

const locSchema = z.object({
  ar: z.string().min(1),
  en: z.string().min(1),
  de: z.string().default(""),
  fr: z.string().default(""),
  zh: z.string().default(""),
});

const contentSchema = z.object({
  heroEyebrow: locSchema,
  heroTitle: locSchema,
  heroSubtitle: locSchema,
  aboutStory: locSchema,
  servicesIntro: locSchema,
  promotionalBanner: locSchema,
  promotionalActive: z.boolean(),
  contactPhone: z.string().min(5),
  contactEmail: z.string().email(),
  heroImageUrl: z.string().min(1),
});

export async function GET() {
  try {
    await requireStaffPermission("content:manage");
    const versions = await listSiteContentVersions();
    return jsonOk({ versions });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("content:manage");
    const body = z
      .object({
        label: z.string().min(2).max(120),
        content: contentSchema,
      })
      .parse(await request.json());

    const draft = await saveContentDraft(body.label, body.content, staff);
    return jsonOk({ version: draft }, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaffPermission("content:publish");
    const body = z
      .object({
        versionId: z.string().min(1),
        action: z.enum(["publish", "rollback"]),
      })
      .parse(await request.json());

    const published = await publishSiteContentVersion(body.versionId, staff);
    return jsonOk({ version: published });
  } catch (err) {
    return jsonError(err);
  }
}
