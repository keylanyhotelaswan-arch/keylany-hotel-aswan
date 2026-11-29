import { z } from "zod";
import {
  addGalleryImage,
  deleteGalleryImage,
  listGalleryImages,
  updateGalleryImage,
} from "@/features/admin/content-service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  resolveImageExtension,
  saveUploadedImageBuffer,
} from "@/lib/image-upload";

const CATEGORIES = ["hotel", "rooms", "gallery", "tours", "branding"] as const;

export async function GET() {
  try {
    const images = await listGalleryImages(false);
    return jsonOk({ images });
  } catch (err) {
    return jsonError(err, 500);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("gallery:manage");
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      const rawCategory = String(formData.get("category") || "gallery");
      const titleEn = String(formData.get("titleEn") || "Hotel Photo").trim();
      const titleAr = String(formData.get("titleAr") || titleEn).trim();
      const registerInGallery = formData.get("registerInGallery") !== "false";

      if (!(file instanceof File)) {
        return jsonError(new Error("No image file uploaded"));
      }
      if (!CATEGORIES.includes(rawCategory as (typeof CATEGORIES)[number])) {
        return jsonError(new Error("Invalid media category"));
      }
      const ext = resolveImageExtension(file.name, file.type);
      if (!ext) {
        return jsonError(
          new Error(
            `File "${file.name}" (${file.type || "unknown"}) is not a recognized image format.`
          )
        );
      }
      if (file.size > MAX_IMAGE_UPLOAD_BYTES || file.size === 0) {
        return jsonError(new Error("Image size must be between 1 byte and 15 MB"));
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const imageUrl = await saveUploadedImageBuffer({
        buffer,
        category: rawCategory,
        ext,
        mimeType: file.type,
      });
      let galleryId: string | null = null;
      if (registerInGallery) {
        const titleLoc = {
          ar: titleAr,
          en: titleEn,
          de: titleEn,
          fr: titleEn,
          zh: titleEn,
        };
        galleryId = await addGalleryImage({
          category: rawCategory as (typeof CATEGORIES)[number],
          imageUrl,
          title: titleLoc,
          alt: titleLoc,
          isPlaceholder: false,
        });
      }

      const db = await getDb();
      await recordAuditLog(db, staff, "media.upload", "gallery_image", galleryId, {
        imageUrl,
        category: rawCategory,
      });

      return jsonOk({ imageUrl, galleryId }, 201);
    }

    const body = z
      .object({
        category: z.enum(CATEGORIES),
        imageUrl: z.string().min(1),
        titleEn: z.string().min(1),
        titleAr: z.string().min(1),
        isPlaceholder: z.boolean().default(false),
        sortOrder: z.number().int().min(0).default(10),
      })
      .parse(await request.json());

    const titleLoc = {
      ar: body.titleAr,
      en: body.titleEn,
      de: body.titleEn,
      fr: body.titleEn,
      zh: body.titleEn,
    };
    const id = await addGalleryImage({
      category: body.category,
      imageUrl: body.imageUrl,
      title: titleLoc,
      alt: titleLoc,
      isPlaceholder: body.isPlaceholder,
      sortOrder: body.sortOrder,
    });
    return jsonOk({ id }, 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function PATCH(request: Request) {
  try {
    const staff = await requireStaffPermission("gallery:manage");
    const body = z
      .object({
        id: z.string().min(1),
        sortOrder: z.number().int().min(0).optional(),
        isActive: z.boolean().optional(),
        category: z.enum(CATEGORIES).optional(),
      })
      .parse(await request.json());

    await updateGalleryImage(body.id, body);
    const db = await getDb();
    await recordAuditLog(db, staff, "gallery.update", "gallery_image", body.id, body);
    return jsonOk({ updated: true });
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("gallery:manage");
    const id = new URL(request.url).searchParams.get("id");
    if (!id) return jsonError(new Error("Missing image id"));
    await deleteGalleryImage(id);
    const db = await getDb();
    await recordAuditLog(db, staff, "gallery.delete", "gallery_image", id);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
