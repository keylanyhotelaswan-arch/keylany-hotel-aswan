import { z } from "zod";
import {
  createMediaAssetRecord,
  deleteMediaAssetRecord,
  extractImageDimensions,
  listMediaAssets,
  updateMediaAssetRecord,
} from "@/features/admin/media-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { requireStaffPermission } from "@/lib/auth";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  resolveImageExtension,
  saveUploadedImageBuffer,
} from "@/lib/image-upload";
import type {
  MediaAssetCategory,
  MediaPermissionStatus,
  MediaSourceType,
} from "@/types/hotel";

const CATEGORIES: MediaAssetCategory[] = [
  "single_room",
  "double_room",
  "triple_room",
  "quadruple_room",
  "five_person_suite",
  "private_bathrooms",
  "reception",
  "facilities",
  "general_gallery",
  "tours",
  "branding",
];

const PERMISSIONS: MediaPermissionStatus[] = [
  "approved",
  "pending_authorization",
  "unapproved",
  "rejected",
];

const SOURCES: MediaSourceType[] = [
  "owner_upload",
  "booking_export",
  "placeholder",
  "other_authorized",
];

export async function GET(request: Request) {
  try {
    await requireStaffPermission("gallery:manage");
    const url = new URL(request.url);
    const assets = await listMediaAssets({
      category: url.searchParams.get("category") || "all",
      permissionStatus: url.searchParams.get("permission") || "all",
      search: url.searchParams.get("search") || "",
    });
    return jsonOk({ assets });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("gallery:manage");
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const files = formData.getAll("files").filter((f): f is File => f instanceof File);
      const singleFile = formData.get("file");
      if (files.length === 0 && singleFile instanceof File) {
        files.push(singleFile);
      }
      if (files.length === 0) {
        return jsonError(new Error("Please select one or more image files to upload."));
      }

      const category = String(formData.get("category") || "general_gallery") as MediaAssetCategory;
      if (!CATEGORIES.includes(category)) {
        return jsonError(new Error("Invalid media category"));
      }
      const roomTypeId = String(formData.get("roomTypeId") || "").trim() || null;
      const sourceType = (String(formData.get("sourceType") || "owner_upload") as MediaSourceType);
      const permissionStatus = (String(
        formData.get("permissionStatus") || "pending_authorization"
      ) as MediaPermissionStatus);
      const sourceUrl = String(formData.get("sourceUrl") || "").trim() || null;
      const titleEn = String(formData.get("titleEn") || "").trim();
      const titleAr = String(formData.get("titleAr") || "").trim();
      const altEn = String(formData.get("altEn") || "").trim();
      const altAr = String(formData.get("altAr") || "").trim();
      const captionEn = String(formData.get("captionEn") || "").trim();
      const captionAr = String(formData.get("captionAr") || "").trim();
      const keywordsEn = String(formData.get("keywordsEn") || "").trim();
      const keywordsAr = String(formData.get("keywordsAr") || "").trim();
      const seoFilename = String(formData.get("seoFilename") || "").trim() || null;
      const language = String(formData.get("language") || "all").trim() || "all";
      const assignAsPrimary = formData.get("assignAsPrimary") === "true";

      const createdAssets = [];

      for (const file of files) {
        const ext = resolveImageExtension(file.name, file.type);
        if (!ext) {
          return jsonError(
            new Error(
              `File "${file.name}" (${file.type || "unknown"}) is not a recognized image format.`
            )
          );
        }
        if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
          return jsonError(new Error(`File "${file.name}" exceeds 15 MB limit.`));
        }

        const buffer = Buffer.from(await file.arrayBuffer());
        const dims = extractImageDimensions(buffer, file.type);
        const imageUrl = await saveUploadedImageBuffer({
          buffer,
          category,
          ext,
          mimeType: file.type,
        });
        const baseName = file.name.replace(/\.[^/.]+$/, "");
        const finalTitleEn = titleEn || baseName;
        const finalTitleAr = titleAr || finalTitleEn;
        const finalAltEn = altEn || finalTitleEn;
        const finalAltAr = altAr || finalTitleAr;

        const asset = await createMediaAssetRecord(
          {
            category,
            roomTypeId,
            imageUrl,
            title: {
              ar: finalTitleAr,
              en: finalTitleEn,
              de: finalTitleEn,
              fr: finalTitleEn,
              zh: finalTitleEn,
            },
            alt: {
              ar: finalAltAr,
              en: finalAltEn,
              de: finalAltEn,
              fr: finalAltEn,
              zh: finalAltEn,
            },
            caption: {
              ar: captionAr,
              en: captionEn,
              de: captionEn,
              fr: captionEn,
              zh: captionEn,
            },
            keywords: {
              ar: keywordsAr,
              en: keywordsEn,
              de: keywordsEn,
              fr: keywordsEn,
              zh: keywordsEn,
            },
            seoFilename,
            language,
            sourceType: SOURCES.includes(sourceType) ? sourceType : "owner_upload",
            sourceUrl,
            width: dims.width,
            height: dims.height,
            fileSizeBytes: file.size,
            mimeType: file.type,
            permissionStatus: PERMISSIONS.includes(permissionStatus)
              ? permissionStatus
              : "pending_authorization",
            isPlaceholder: sourceType === "placeholder",
            assignAsPrimaryRoomPhoto: assignAsPrimary && createdAssets.length === 0,
          },
          staff
        );
        createdAssets.push(asset);
      }

      return jsonOk({ assets: createdAssets }, 201);
    }

    const body = z
      .object({
        category: z.enum(CATEGORIES as [MediaAssetCategory, ...MediaAssetCategory[]]),
        roomTypeId: z.string().nullable().optional(),
        imageUrl: z.string().min(1),
        titleEn: z.string().min(1),
        titleAr: z.string().min(1),
        altEn: z.string().optional(),
        altAr: z.string().optional(),
        captionEn: z.string().optional(),
        captionAr: z.string().optional(),
        keywordsEn: z.string().optional(),
        keywordsAr: z.string().optional(),
        seoFilename: z.string().nullable().optional(),
        language: z.string().nullable().optional(),
        sourceType: z.enum(SOURCES as [MediaSourceType, ...MediaSourceType[]]).default("owner_upload"),
        sourceUrl: z.string().nullable().optional(),
        permissionStatus: z
          .enum(PERMISSIONS as [MediaPermissionStatus, ...MediaPermissionStatus[]])
          .default("pending_authorization"),
      })
      .parse(await request.json());

    const asset = await createMediaAssetRecord(
      {
        category: body.category,
        roomTypeId: body.roomTypeId ?? null,
        imageUrl: body.imageUrl,
        title: {
          ar: body.titleAr,
          en: body.titleEn,
          de: body.titleEn,
          fr: body.titleEn,
          zh: body.titleEn,
        },
        alt: {
          ar: body.altAr || body.titleAr,
          en: body.altEn || body.titleEn,
          de: body.altEn || body.titleEn,
          fr: body.altEn || body.titleEn,
          zh: body.altEn || body.titleEn,
        },
        caption: {
          ar: body.captionAr || "",
          en: body.captionEn || "",
          de: body.captionEn || "",
          fr: body.captionEn || "",
          zh: body.captionEn || "",
        },
        keywords: {
          ar: body.keywordsAr || "",
          en: body.keywordsEn || "",
          de: body.keywordsEn || "",
          fr: body.keywordsEn || "",
          zh: body.keywordsEn || "",
        },
        seoFilename: body.seoFilename ?? null,
        language: body.language ?? "all",
        sourceType: body.sourceType,
        sourceUrl: body.sourceUrl ?? null,
        permissionStatus: body.permissionStatus,
        isPlaceholder: body.sourceType === "placeholder",
      },
      staff
    );

    return jsonOk({ assets: [asset] }, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaffPermission("gallery:manage");
    const locSchema = z.object({
      ar: z.string(),
      en: z.string(),
      de: z.string().default(""),
      fr: z.string().default(""),
      zh: z.string().default(""),
    });
    const body = z
      .object({
        id: z.string().min(1),
        category: z.enum(CATEGORIES as [MediaAssetCategory, ...MediaAssetCategory[]]).optional(),
        roomTypeId: z.string().nullable().optional(),
        title: locSchema.optional(),
        alt: locSchema.optional(),
        caption: locSchema.optional(),
        keywords: locSchema.optional(),
        seoFilename: z.string().nullable().optional(),
        language: z.string().nullable().optional(),
        permissionStatus: z
          .enum(PERMISSIONS as [MediaPermissionStatus, ...MediaPermissionStatus[]])
          .optional(),
        sortOrder: z.number().int().min(0).optional(),
        assignToRoomPrimary: z.boolean().optional(),
      })
      .parse(await request.json());

    const asset = await updateMediaAssetRecord(body.id, body, staff);
    return jsonOk({ asset });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("gallery:manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError(new Error("Missing media asset id"));
    await deleteMediaAssetRecord(id, staff);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
