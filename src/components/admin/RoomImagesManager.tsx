"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Star,
  Trash2,
  UploadCloud,
} from "lucide-react";
import type { AdminLang } from "@/features/admin/admin-i18n";
import type { RoomType } from "@/types/hotel";

export function RoomImagesManager({
  rooms,
  selectedRoomId,
  onSelectRoom,
  lang,
  canEdit,
  onChanged,
  onMessage,
  onError,
}: {
  rooms: RoomType[];
  selectedRoomId: string | null;
  onSelectRoom: (room: RoomType) => void;
  lang: AdminLang;
  canEdit: boolean;
  onChanged: () => Promise<void>;
  onMessage: (msg: string) => void;
  onError: (err: string) => void;
}) {
  const isAr = lang === "ar";
  const activeRoom = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0] ?? null;
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [draggingImageId, setDraggingImageId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!activeRoom) return null;

  async function uploadFiles(fileList: FileList | File[]) {
    if (!activeRoom || !canEdit) return;
    const files = Array.from(fileList).filter((f) => f.size > 0);
    if (files.length === 0) return;

    setBusy(true);
    onError("");
    try {
      const fd = new FormData();
      fd.append("roomTypeId", activeRoom.id);
      for (const file of files) {
        fd.append("files", file);
      }

      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.error || (isAr ? "فشل رفع الصور" : "Upload failed"));
        return;
      }
      onMessage(
        isAr
          ? `تم رفع ${json.data.count} صورة لـ ${activeRoom.names.ar} بنجاح.`
          : `Uploaded ${json.data.count} photo(s) for ${activeRoom.names.en}.`
      );
      await onChanged();
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleSetPrimary(imageId: string) {
    if (!activeRoom || !canEdit) return;
    setBusy(true);
    try {
      const orderedIds = activeRoom.images.map((img) => img.id);
      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reorder_images",
          roomTypeId: activeRoom.id,
          orderedImageIds: orderedIds,
          primaryImageId: imageId,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.error || "Failed to update cover photo");
        return;
      }
      onMessage(
        isAr ? "تم تعيين الصورة الرئيسية للغرفة." : "Main cover photo updated."
      );
      await onChanged();
    } finally {
      setBusy(false);
    }
  }

  async function handleMoveOrder(index: number, delta: -1 | 1) {
    if (!activeRoom || !canEdit) return;
    const target = index + delta;
    if (target < 0 || target >= activeRoom.images.length) return;
    const nextOrder = activeRoom.images.map((i) => i.id);
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(target, 0, moved);
    await persistOrder(nextOrder);
  }

  async function handleCardDrop(targetImageId: string) {
    if (!activeRoom || !canEdit || !draggingImageId || draggingImageId === targetImageId) {
      setDraggingImageId(null);
      return;
    }
    const ids = activeRoom.images.map((i) => i.id);
    const fromIdx = ids.indexOf(draggingImageId);
    const toIdx = ids.indexOf(targetImageId);
    if (fromIdx === -1 || toIdx === -1) {
      setDraggingImageId(null);
      return;
    }
    const [moved] = ids.splice(fromIdx, 1);
    ids.splice(toIdx, 0, moved);
    setDraggingImageId(null);
    await persistOrder(ids);
  }

  async function persistOrder(orderedImageIds: string[]) {
    if (!activeRoom) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reorder_images",
          roomTypeId: activeRoom.id,
          orderedImageIds,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.error || "Failed to reorder photos");
        return;
      }
      onMessage(isAr ? "تم تحديث ترتيب الصور." : "Photo order updated.");
      await onChanged();
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteImage(imageId: string) {
    if (!canEdit) return;
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/rooms?imageId=${encodeURIComponent(imageId)}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.ok) {
        onError(json.error || "Failed to delete photo");
        return;
      }
      onMessage(isAr ? "تم حذف الصورة." : "Photo deleted.");
      await onChanged();
    } finally {
      setBusy(false);
    }
  }

  return (
    <section
      data-testid="room-images-manager"
      className="card-hotel p-6 space-y-5 border-gold-300/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-semibold text-navy-900 flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-gold-600" />
            {isAr
              ? "إدارة صور الغرف (رفع متعدد وسحب وإفلات)"
              : "Room Photo Upload & Gallery Manager"}
          </h3>
          <p className="text-xs text-slate-600 mt-0.5">
            {isAr
              ? "اختر نوع الغرفة، ثم اسحب وأفلت عدة صور أو رتبها وحدد صورة الغلاف لتظهر فوراً على الموقع."
              : "Pick a room category, drag & drop multiple photos, reorder them, and set the main cover photo — updates sync immediately to the public gallery slider."}
          </p>
        </div>
        <span className="rounded-full bg-sand-100 px-3 py-1 text-xs font-semibold text-navy-900">
          {activeRoom.images.length} {isAr ? "صورة" : "photo(s)"}
        </span>
      </div>

      {/* Independent room selector pills */}
      <div className="flex flex-wrap gap-2">
        {rooms.map((r) => {
          const active = r.id === activeRoom.id;
          return (
            <button
              key={r.id}
              type="button"
              data-testid={`photo-room-tab-${r.slug}`}
              onClick={() => onSelectRoom(r)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-navy-900 bg-navy-900 text-white shadow-sm"
                  : "border-sand-300 bg-sand-50 text-navy-900 hover:border-gold-500"
              }`}
            >
              {isAr ? r.names.ar : r.names.en} ({r.images.length})
            </button>
          );
        })}
      </div>

      {/* Multi-Image Drag & Drop Dropzone */}
      {canEdit && (
        <div
          data-testid="room-photo-dropzone"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFiles(true);
          }}
          onDragLeave={() => setIsDraggingFiles(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFiles(false);
            if (e.dataTransfer.files?.length) {
              void uploadFiles(e.dataTransfer.files);
            }
          }}
          onClick={() => inputRef.current?.click()}
          className={`cursor-pointer rounded-2xl border-2 border-dashed p-6 text-center transition ${
            isDraggingFiles
              ? "border-gold-500 bg-gold-50"
              : "border-sand-300 bg-sand-50/70 hover:border-gold-400 hover:bg-gold-50/40"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="image/*,.heic,.heif,.avif,.jfif,.bmp,.tif,.tiff,.gif,.webp,.png,.jpg,.jpeg,.svg"
            onChange={(e) => {
              if (e.target.files?.length) {
                void uploadFiles(e.target.files);
              }
            }}
            className="hidden"
          />
          <UploadCloud className="mx-auto h-8 w-8 text-gold-600" />
          <p className="mt-2 text-sm font-semibold text-navy-900">
            {busy
              ? isAr
                ? "جاري رفع الصور وتحديث المعرض..."
                : "Uploading & updating gallery..."
              : isAr
                ? `اسحب وأفلت صور "${activeRoom.names.ar}" هنا أو اضغط لاختيار عدة صور`
                : `Drag & drop photos for "${activeRoom.names.en}" here, or click to select multiple files`}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            JPG, PNG, WEBP, AVIF, HEIC, HEIF (max 15 MB)
          </p>
        </div>
      )}

      {/* Visual Photo Grid */}
      {activeRoom.images.length === 0 ? (
        <p className="rounded-xl border border-sand-200 bg-sand-50 p-4 text-center text-xs text-slate-500">
          {isAr
            ? "لا توجد صور مضافة لهذه الغرفة بعد."
            : "No photos attached to this room category yet."}
        </p>
      ) : (
        <div
          data-testid="room-photos-grid"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {activeRoom.images.map((img, idx) => (
            <div
              key={img.id}
              draggable={canEdit}
              onDragStart={() => setDraggingImageId(img.id)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => void handleCardDrop(img.id)}
              className={`group rounded-2xl border overflow-hidden bg-white shadow-sm transition ${
                img.isPrimary
                  ? "border-gold-500 ring-2 ring-gold-300/60"
                  : "border-sand-200 hover:border-gold-300"
              }`}
            >
              <div className="relative aspect-[16/10] bg-sand-100">
                <img
                  src={img.imageUrl}
                  alt={isAr ? img.alt.ar || activeRoom.names.ar : img.alt.en || activeRoom.names.en}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2 start-2 rounded-full bg-navy-900/85 px-2 py-0.5 text-[10px] font-bold text-white">
                  #{idx + 1}
                </span>
                {img.isPrimary && (
                  <span className="absolute top-2 end-2 inline-flex items-center gap-1 rounded-full bg-gold-500 px-2.5 py-0.5 text-[10px] font-bold text-navy-950 shadow">
                    <Star className="h-3 w-3 fill-current" />
                    {isAr ? "الغلاف الرئيسي" : "Main Cover"}
                  </span>
                )}
              </div>

              {canEdit && (
                <div className="flex items-center justify-between gap-1.5 border-t border-sand-200 bg-sand-50/70 px-2.5 py-2">
                  <button
                    type="button"
                    disabled={busy || img.isPrimary}
                    onClick={() => void handleSetPrimary(img.id)}
                    title={isAr ? "تعيين كصورة رئيسية" : "Set as Main Cover"}
                    className={`inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                      img.isPrimary
                        ? "bg-gold-100 text-gold-800 cursor-default"
                        : "bg-white border border-sand-300 text-navy-900 hover:border-gold-500 hover:bg-gold-50"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    {isAr ? "رئيسية" : "Cover"}
                  </button>

                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      disabled={busy || idx === 0}
                      onClick={() => void handleMoveOrder(idx, -1)}
                      aria-label="Move photo earlier"
                      className="rounded-lg border border-sand-300 bg-white p-1 text-navy-900 hover:bg-sand-100 disabled:opacity-35"
                    >
                      {isAr ? (
                        <ArrowRight className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowLeft className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busy || idx === activeRoom.images.length - 1}
                      onClick={() => void handleMoveOrder(idx, 1)}
                      aria-label="Move photo later"
                      className="rounded-lg border border-sand-300 bg-white p-1 text-navy-900 hover:bg-sand-100 disabled:opacity-35"
                    >
                      {isAr ? (
                        <ArrowLeft className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowRight className="h-3.5 w-3.5" />
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void handleDeleteImage(img.id)}
                      aria-label="Delete photo"
                      className="rounded-lg border border-rose-200 bg-rose-50 p-1 text-rose-700 hover:bg-rose-100 disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
