import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const MAX_IMAGE_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/pjpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "image/heic-sequence": ".heic",
  "image/heif-sequence": ".heif",
  "image/gif": ".gif",
  "image/bmp": ".bmp",
  "image/x-ms-bmp": ".bmp",
  "image/tiff": ".tiff",
  "image/x-tiff": ".tiff",
  "image/x-icon": ".ico",
  "image/vnd.microsoft.icon": ".ico",
  "image/svg+xml": ".svg",
  "image/jxl": ".jxl",
};

const VALID_IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".jfif",
  ".pjpeg",
  ".pjp",
  ".png",
  ".webp",
  ".avif",
  ".heic",
  ".heif",
  ".gif",
  ".bmp",
  ".tif",
  ".tiff",
  ".ico",
  ".svg",
  ".jxl",
  ".apng",
]);

/**
 * Validates that an uploaded file is a genuine image format (supporting all common
 * web, desktop, and mobile camera image formats while blocking non-image files)
 * and returns a safe file extension.
 */
export function resolveImageExtension(
  filename: string,
  mimeType: string
): string | null {
  const normalizedMime = (mimeType || "").toLowerCase().trim();
  const rawExt = path.extname(filename || "").toLowerCase();

  if (MIME_TO_EXT[normalizedMime]) {
    return VALID_IMAGE_EXTENSIONS.has(rawExt)
      ? rawExt
      : MIME_TO_EXT[normalizedMime];
  }

  // Accept any standard image/* MIME type (e.g. vendor subtypes) if extension is safe or derivable
  if (normalizedMime.startsWith("image/")) {
    if (VALID_IMAGE_EXTENSIONS.has(rawExt)) {
      return rawExt;
    }
    const subtype = normalizedMime.slice("image/".length).replace(/[^a-z0-9]/g, "");
    if (subtype) {
      return `.${subtype}`;
    }
  }

  // Fallback for browsers/OSes that send empty MIME or application/octet-stream for HEIC/AVIF/JFIF
  if (
    (!normalizedMime || normalizedMime === "application/octet-stream") &&
    VALID_IMAGE_EXTENSIONS.has(rawExt)
  ) {
    return rawExt;
  }

  return null;
}

/**
 * Stores an uploaded image in Supabase Storage, Vercel Blob (when BLOB_READ_WRITE_TOKEN
 * is set), or local `public/images/uploads` disk storage.
 */
export async function saveUploadedImageBuffer(input: {
  buffer: Buffer;
  category: string;
  ext: string;
  mimeType: string;
}): Promise<string> {
  const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${input.ext}`;
  const objectPath = `${input.category}/${safeName}`;
  const contentType = input.mimeType || "application/octet-stream";

  if (process.env.STORAGE_PROVIDER === "supabase") {
    const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, "");
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "hotel-media";
    if (!supabaseUrl || !serviceKey) {
      throw new Error(
        "Supabase Storage is enabled but SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are missing."
      );
    }
    const res = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        apikey: serviceKey,
        "Content-Type": contentType,
        "x-upsert": "true",
      },
      body: new Uint8Array(input.buffer),
    });
    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText);
      throw new Error(`Supabase upload failed (${res.status}): ${detail}`);
    }
    return `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`;
  }

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const res = await fetch(
      `https://blob.vercel-storage.com/keylany/${objectPath}`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
          "x-content-type": contentType,
        },
        body: new Uint8Array(input.buffer),
      }
    );
    if (!res.ok) {
      const detail = await res.text().catch(() => res.statusText);
      throw new Error(`Vercel Blob upload failed (${res.status}): ${detail}`);
    }
    const json = (await res.json()) as { url?: string };
    if (!json.url) {
      throw new Error("Vercel Blob upload did not return a public URL.");
    }
    return json.url;
  }

  if (process.env.VERCEL === "1") {
    throw new Error(
      "On Vercel serverless hosting, configure BLOB_READ_WRITE_TOKEN (Vercel Blob) or STORAGE_PROVIDER=supabase to upload new images."
    );
  }

  const relDir = path.join("images", "uploads", input.category);
  const absDir = path.join(process.cwd(), "public", relDir);
  fs.mkdirSync(absDir, { recursive: true });
  fs.writeFileSync(path.join(absDir, safeName), input.buffer);
  return `/${relDir.replace(/\\/g, "/")}/${safeName}`;
}
