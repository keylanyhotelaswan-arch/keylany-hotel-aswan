import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import {
  addRoomImage,
  deleteRoom,
  deleteRoomImage,
  getRoomById,
  listRooms,
  saveRoom,
  updateRoomImagesOrder,
  updateRoomInventory,
} from "@/features/rooms/service";
import { jsonError, jsonOk } from "@/lib/api-utils";
import { recordAuditLog } from "@/lib/audit";
import { requireStaffPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import {
  MAX_IMAGE_UPLOAD_BYTES,
  resolveImageExtension,
} from "@/lib/image-upload";

const localizedSchema = z.object({
  ar: z.string().min(1),
  en: z.string().min(1),
  de: z.string().default(""),
  fr: z.string().default(""),
  zh: z.string().default(""),
});

const roomSchema = z.object({
  id: z.string().optional(),
  slug: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/),
  sortOrder: z.number().int().min(0).default(10),
  isActive: z.boolean().default(true),
  physicalInventory: z.number().int().min(0).max(200),
  maxAdults: z.number().int().min(1).max(20),
  maxChildren: z.number().int().min(0).max(20),
  maxOccupancy: z.number().int().min(1).max(20),
  allowCoupleSharedBed: z.boolean().default(false),
  sizeSqm: z.number().int().min(5).max(500).nullable().default(null),
  names: localizedSchema,
  shortDescriptions: localizedSchema,
  descriptions: localizedSchema,
  bedConfigs: localizedSchema,
  facilities: z.array(z.string()).default([]),
  defaultPriceEgp: z.number().positive(),
  defaultPriceUsd: z.number().positive(),
  groupDiscountPct: z.number().min(0).max(50).optional().default(0),
});

export async function GET() {
  try {
    await requireStaffPermission("rooms:view");
    const rooms = await listRooms(false);
    return jsonOk({ rooms });
  } catch (err) {
    return jsonError(err);
  }
}

export async function POST(request: Request) {
  try {
    const staff = await requireStaffPermission("rooms:manage");
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const roomTypeId = String(formData.get("roomTypeId") || "").trim();
      if (!roomTypeId) {
        return jsonError(new Error("Missing roomTypeId"));
      }
      const room = await getRoomById(roomTypeId);
      if (!room) {
        return jsonError(new Error("Room category not found"), 404);
      }

      const files = formData
        .getAll("files")
        .filter((item): item is File => item instanceof File);
      const singleFile = formData.get("file");
      if (files.length === 0 && singleFile instanceof File) {
        files.push(singleFile);
      }
      if (files.length === 0) {
        return jsonError(new Error("Please select one or more image files."));
      }

      const hasRealPrimary = room.images.some(
        (img) => img.isPrimary && !img.isPlaceholder
      );
      const uploadedIds: string[] = [];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const ext = resolveImageExtension(file.name, file.type);
        if (!ext) {
          return jsonError(
            new Error(
              `File "${file.name}" (${file.type || "unknown"}) is not a recognized image format.`
            )
          );
        }
        if (file.size <= 0 || file.size > MAX_IMAGE_UPLOAD_BYTES) {
          return jsonError(
            new Error(`File "${file.name}" exceeds the 15 MB limit.`)
          );
        }

        const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}${ext}`;
        const relDir = path.join("images", "uploads", "rooms", room.slug);
        const absDir = path.join(process.cwd(), "public", relDir);
        fs.mkdirSync(absDir, { recursive: true });
        fs.writeFileSync(
          path.join(absDir, safeName),
          Buffer.from(await file.arrayBuffer())
        );

        const imageUrl = `/${relDir.replace(/\\/g, "/")}/${safeName}`;
        const makePrimary = !hasRealPrimary && i === 0;
        const imgId = await addRoomImage({
          roomTypeId,
          imageUrl,
          alt: room.names,
          isPrimary: makePrimary,
          isPlaceholder: false,
        });
        uploadedIds.push(imgId);
      }

      const db = await getDb();
      await recordAuditLog(db, staff, "room_images.bulk_upload", "room_type", roomTypeId, {
        count: uploadedIds.length,
        uploadedIds,
      });

      return jsonOk({ uploadedIds, count: uploadedIds.length }, 201);
    }

    const body = await request.json();

    if (body.action === "add_image") {
      const schema = z.object({
        roomTypeId: z.string().min(1),
        imageUrl: z.string().min(1),
        alt: localizedSchema.optional(),
        isPrimary: z.boolean().default(false),
        isPlaceholder: z.boolean().default(false),
      });
      const data = schema.parse(body);
      const imageId = await addRoomImage({
        roomTypeId: data.roomTypeId,
        imageUrl: data.imageUrl,
        alt: data.alt ?? {
          ar: "صورة الغرفة",
          en: "Room photo",
          de: "Zimmerfoto",
          fr: "Photo de chambre",
          zh: "客房照片",
        },
        isPrimary: data.isPrimary,
        isPlaceholder: data.isPlaceholder,
      });
      const db = await getDb();
      await recordAuditLog(db, staff, "room_image.add", "room_type", data.roomTypeId, {
        imageId,
        imageUrl: data.imageUrl,
      });
      return jsonOk({ imageId }, 201);
    }

    if (body.action === "reorder_images") {
      const schema = z.object({
        roomTypeId: z.string().min(1),
        orderedImageIds: z.array(z.string()),
        primaryImageId: z.string().optional(),
      });
      const data = schema.parse(body);
      await updateRoomImagesOrder(
        data.roomTypeId,
        data.orderedImageIds,
        data.primaryImageId
      );
      return jsonOk({ updated: true });
    }

    if (body.action === "adjust_inventory") {
      const schema = z.object({
        roomTypeId: z.string().min(1),
        physicalInventory: z.number().int().min(0).max(200),
      });
      const data = schema.parse(body);
      const updatedCount = await updateRoomInventory(
        data.roomTypeId,
        data.physicalInventory
      );
      const db = await getDb();
      await recordAuditLog(
        db,
        staff,
        "room.inventory.update",
        "room_type",
        data.roomTypeId,
        { physicalInventory: updatedCount }
      );
      return jsonOk({ physicalInventory: updatedCount });
    }

    const input = roomSchema.parse(body);
    const id = await saveRoom(input);
    const db = await getDb();
    await recordAuditLog(
      db,
      staff,
      input.id ? "room.update" : "room.create",
      "room_type",
      id,
      { slug: input.slug, defaultPriceEgp: input.defaultPriceEgp, defaultPriceUsd: input.defaultPriceUsd }
    );
    return jsonOk({ id }, input.id ? 200 : 201);
  } catch (err) {
    return jsonError(err);
  }
}

export async function DELETE(request: Request) {
  try {
    const staff = await requireStaffPermission("rooms:manage");
    const url = new URL(request.url);
    const imageId = url.searchParams.get("imageId");
    const roomId = url.searchParams.get("id");

    if (imageId) {
      await deleteRoomImage(imageId);
      const db = await getDb();
      await recordAuditLog(db, staff, "room_image.delete", "room_image", imageId);
      return jsonOk({ deleted: true });
    }

    if (!roomId) {
      return jsonError(new Error("Missing room id"));
    }
    await deleteRoom(roomId);
    const db = await getDb();
    await recordAuditLog(db, staff, "room.delete", "room_type", roomId);
    return jsonOk({ deleted: true });
  } catch (err) {
    return jsonError(err);
  }
}
