"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Search,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import type {
  MediaAsset,
  MediaAssetCategory,
  MediaPermissionStatus,
  MediaSourceType,
  RoomType,
} from "@/types/hotel";

const MEDIA_CATEGORIES: Array<{ value: MediaAssetCategory; label: string }> = [
  { value: "single_room", label: "1. Single Room" },
  { value: "double_room", label: "2. Double Room" },
  { value: "triple_room", label: "3. Triple Room" },
  { value: "quadruple_room", label: "4. Quadruple Room" },
  { value: "five_person_suite", label: "5. Five-Person Family Suite" },
  { value: "private_bathrooms", label: "6. Private Bathrooms" },
  { value: "reception", label: "7. Reception" },
  { value: "facilities", label: "8. Hotel Facilities" },
  { value: "general_gallery", label: "9. General Hotel Gallery" },
  { value: "tours", label: "Tours & Transfers" },
  { value: "branding", label: "Branding" },
];

export function MediaImportTab({
  initialAssets,
  rooms,
  lang = "en",
  onChanged,
}: {
  initialAssets: MediaAsset[];
  rooms: RoomType[];
  lang?: AdminLang;
  onChanged: () => void;
}) {
  const t = ADMIN_I18N[lang].media;
  const [assets, setAssets] = useState<MediaAsset[]>(initialAssets);
  const [filterCategory, setFilterCategory] = useState<string>("all");
  const [filterPermission, setFilterPermission] = useState<string>("all");
  const [search, setSearch] = useState("");

  // Upload form
  const [category, setCategory] = useState<MediaAssetCategory>("double_room");
  const [roomTypeId, setRoomTypeId] = useState<string>(rooms[0]?.id || "");
  const [sourceType, setSourceType] = useState<MediaSourceType>("owner_upload");
  const [sourceUrl, setSourceUrl] = useState("");
  const [permissionStatus, setPermissionStatus] =
    useState<MediaPermissionStatus>("pending_authorization");
  const [titleEn, setTitleEn] = useState("");
  const [titleAr, setTitleAr] = useState("");
  const [altEn, setAltEn] = useState("");
  const [altAr, setAltAr] = useState("");
  const [captionEn, setCaptionEn] = useState("");
  const [captionAr, setCaptionAr] = useState("");
  const [keywordsEn, setKeywordsEn] = useState("");
  const [keywordsAr, setKeywordsAr] = useState("");
  const [seoFilename, setSeoFilename] = useState("");
  const [mediaLang, setMediaLang] = useState("all");
  const [assignPrimary, setAssignPrimary] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function reloadAssets(
    cat = filterCategory,
    perm = filterPermission,
    q = search
  ) {
    const params = new URLSearchParams();
    if (cat !== "all") params.set("category", cat);
    if (perm !== "all") params.set("permission", perm);
    if (q.trim()) params.set("search", q.trim());
    const res = await fetch(`/api/admin/media?${params.toString()}`);
    const data = await res.json();
    if (res.ok && data.ok) {
      setAssets(data.data.assets);
    }
    onChanged();
  }

  async function handleFilesUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setMsg(null);
    setErr(null);

    try {
      const fd = new FormData();
      Array.from(files).forEach((f) => fd.append("files", f));
      fd.append("category", category);
      if (roomTypeId) fd.append("roomTypeId", roomTypeId);
      fd.append("sourceType", sourceType);
      if (sourceUrl) fd.append("sourceUrl", sourceUrl);
      fd.append("permissionStatus", permissionStatus);
      if (titleEn) fd.append("titleEn", titleEn);
      if (titleAr) fd.append("titleAr", titleAr);
      if (altEn) fd.append("altEn", altEn);
      if (altAr) fd.append("altAr", altAr);
      if (captionEn) fd.append("captionEn", captionEn);
      if (captionAr) fd.append("captionAr", captionAr);
      if (keywordsEn) fd.append("keywordsEn", keywordsEn);
      if (keywordsAr) fd.append("keywordsAr", keywordsAr);
      if (seoFilename) fd.append("seoFilename", seoFilename);
      fd.append("language", mediaLang);
      fd.append("assignAsPrimary", assignPrimary ? "true" : "false");

      const res = await fetch("/api/admin/media", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to import images");
      }
      setMsg(`Imported ${data.data.assets.length} photograph(s) to Media Library.`);
      setTitleEn("");
      setTitleAr("");
      setAltEn("");
      setAltAr("");
      setCaptionEn("");
      setCaptionAr("");
      setKeywordsEn("");
      setKeywordsAr("");
      setSeoFilename("");
      await reloadAssets();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function handleApproveAndAssign(
    asset: MediaAsset,
    nextPerm: MediaPermissionStatus,
    makePrimary = false
  ) {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: asset.id,
        permissionStatus: nextPerm,
        assignToRoomPrimary: makePrimary,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Update failed");
      return;
    }
    setMsg(
      makePrimary
        ? "Approved photograph assigned as main room photo."
        : `Permission updated to ${nextPerm}.`
    );
    await reloadAssets();
  }

  async function handleDelete(id: string) {
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await reloadAssets();
  }

  const unapprovedCount = assets.filter(
    (a) => a.permissionStatus !== "approved"
  ).length;

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">
          {t.title}
        </h2>
        <p className="text-xs text-slate-500">{t.subtitle}</p>
      </div>

      {unapprovedCount > 0 && (
        <div
          data-testid="unapproved-media-warning"
          className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900"
        >
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <strong>{t.warningPrefix}</strong> {unapprovedCount} {t.warningBody}
          </div>
        </div>
      )}

      {(msg || err) && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            err ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {err || msg}
        </div>
      )}

      {/* Multi-Photo Upload & Import Panel */}
      <div className="card-hotel p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-navy-900">
          {t.importTitle}
        </h3>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">{t.category}</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MediaAssetCategory)}
              className="input-hotel"
            >
              {MEDIA_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {t.assignRoom}
            </label>
            <select
              value={roomTypeId}
              onChange={(e) => setRoomTypeId(e.target.value)}
              className="input-hotel"
            >
              <option value="">{t.noneGallery}</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {lang === "ar" ? r.names.ar : r.names.en}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {t.source}
            </label>
            <select
              value={sourceType}
              onChange={(e) => setSourceType(e.target.value as MediaSourceType)}
              className="input-hotel"
            >
              <option value="owner_upload">{t.sourceOwner}</option>
              <option value="booking_export">{t.sourceBooking}</option>
              <option value="other_authorized">{t.sourceOther}</option>
              <option value="placeholder">{t.sourcePlaceholder}</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {t.permStatus}
            </label>
            <select
              value={permissionStatus}
              onChange={(e) =>
                setPermissionStatus(e.target.value as MediaPermissionStatus)
              }
              className="input-hotel"
            >
              <option value="pending_authorization">{t.permPending}</option>
              <option value="approved">{t.permApproved}</option>
              <option value="unapproved">{t.permUnapproved}</option>
              <option value="rejected">{lang === "ar" ? "مرفوضة" : "Rejected"}</option>
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            placeholder={t.titleEnPh}
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="input-hotel"
          />
          <input
            dir="rtl"
            placeholder={t.titleArPh}
            value={titleAr}
            onChange={(e) => setTitleAr(e.target.value)}
            className="input-hotel"
          />
          <input
            placeholder={t.altEnPh}
            value={altEn}
            onChange={(e) => setAltEn(e.target.value)}
            className="input-hotel"
          />
          <input
            dir="rtl"
            placeholder={lang === "ar" ? "النص البديل ALT بالعربية" : "Alt text (Arabic)"}
            value={altAr}
            onChange={(e) => setAltAr(e.target.value)}
            className="input-hotel"
          />
          <input
            placeholder={lang === "ar" ? "اسم ملف SEO (slug)" : "SEO filename slug (e.g. keylany-double-aswan)"}
            value={seoFilename}
            onChange={(e) => setSeoFilename(e.target.value)}
            className="input-hotel"
          />
          <input
            placeholder={lang === "ar" ? "الكلمات المفتاحية EN" : "SEO Keywords (EN)"}
            value={keywordsEn}
            onChange={(e) => setKeywordsEn(e.target.value)}
            className="input-hotel"
          />
          <input
            dir="rtl"
            placeholder={lang === "ar" ? "الكلمات المفتاحية AR" : "SEO Keywords (AR)"}
            value={keywordsAr}
            onChange={(e) => setKeywordsAr(e.target.value)}
            className="input-hotel"
          />
          <input
            placeholder={t.sourceUrlPh}
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            className="input-hotel"
          />
          <input
            placeholder={lang === "ar" ? "وصف توضيحي Caption EN" : "Caption (EN)"}
            value={captionEn}
            onChange={(e) => setCaptionEn(e.target.value)}
            className="input-hotel"
          />
          <input
            dir="rtl"
            placeholder={lang === "ar" ? "وصف توضيحي Caption AR" : "Caption (AR)"}
            value={captionAr}
            onChange={(e) => setCaptionAr(e.target.value)}
            className="input-hotel"
          />
          <select
            value={mediaLang}
            onChange={(e) => setMediaLang(e.target.value)}
            className="input-hotel"
          >
            <option value="all">{lang === "ar" ? "لغة الصورة: كل اللغات" : "Image Language: All"}</option>
            <option value="ar">Arabic (AR)</option>
            <option value="en">English (EN)</option>
            <option value="de">Deutsch (DE)</option>
            <option value="fr">Français (FR)</option>
            <option value="zh">中文 (ZH)</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900">
            <input
              type="checkbox"
              checked={assignPrimary}
              onChange={(e) => setAssignPrimary(e.target.checked)}
            />
            {t.setFirstPrimary}
          </label>

          <label className="btn-gold cursor-pointer">
            <ImagePlus className="h-4 w-4" />
            {uploading ? t.uploading : t.selectUploadBtn}
            <input
              type="file"
              multiple
              disabled={uploading}
              accept="image/*,.heic,.heif,.avif,.jfif,.bmp,.tif,.tiff,.gif,.webp,.png,.jpg,.jpeg,.svg"
              onChange={handleFilesUpload}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute start-3 top-3 h-4 w-4 text-slate-400" />
          <input
            placeholder={t.searchPh}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              reloadAssets(filterCategory, filterPermission, e.target.value);
            }}
            className="input-hotel !ps-9"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => {
            setFilterCategory(e.target.value);
            reloadAssets(e.target.value, filterPermission, search);
          }}
          className="input-hotel !w-auto"
        >
          <option value="all">{t.allCategories}</option>
          {MEDIA_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <select
          value={filterPermission}
          onChange={(e) => {
            setFilterPermission(e.target.value);
            reloadAssets(filterCategory, e.target.value, search);
          }}
          className="input-hotel !w-auto"
        >
          <option value="all">{t.allPermissions}</option>
          <option value="approved">{t.permApproved}</option>
          <option value="pending_authorization">{t.permPending}</option>
          <option value="unapproved">{t.permUnapproved}</option>
          <option value="rejected">{lang === "ar" ? "مرفوضة" : "Rejected"}</option>
        </select>
      </div>

      {/* Media Library Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => {
          const isApproved = asset.permissionStatus === "approved";
          return (
            <div key={asset.id} className="card-hotel overflow-hidden flex flex-col">
              <div className="relative aspect-[16/10] bg-sand-100">
                <img
                  src={asset.imageUrl}
                  alt={asset.alt.en || asset.title.en}
                  className="h-full w-full object-cover"
                />
                <div className="absolute top-2.5 start-2.5 flex gap-1.5">
                  <Badge variant={isApproved ? "success" : "warning"}>
                    {asset.permissionStatus.replace("_", " ")}
                  </Badge>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="text-[11px] font-bold uppercase text-gold-700">
                    {asset.category.replace("_", " ")} · {asset.sourceType.replace("_", " ")}
                  </div>
                  <h4 className="font-semibold text-sm text-navy-900 mt-0.5">
                    {lang === "ar" ? asset.title.ar || asset.title.en : asset.title.en}
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ALT: {(lang === "ar" ? asset.alt.ar || asset.alt.en : asset.alt.en) || "—"}
                  </p>
                  {(asset.seoFilename || asset.caption?.en || asset.caption?.ar) && (
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {asset.seoFilename ? `SEO: ${asset.seoFilename}` : ""}{" "}
                      {lang === "ar" ? asset.caption?.ar || asset.caption?.en : asset.caption?.en}
                    </p>
                  )}
                  <p className="text-[11px] text-slate-400 mt-1">
                    {asset.width && asset.height
                      ? `${asset.width}×${asset.height}px`
                      : t.dimsNa}{" "}
                    · {asset.mimeType || "image"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-sand-200 pt-3">
                  {!isApproved && (
                    <button
                      type="button"
                      onClick={() => handleApproveAndAssign(asset, "approved", false)}
                      className="btn-gold !py-1 !px-2.5 !text-[11px]"
                    >
                      <CheckCircle2 className="h-3 w-3" /> {t.approveBtn}
                    </button>
                  )}
                  {isApproved && asset.roomTypeId && (
                    <button
                      type="button"
                      onClick={() => handleApproveAndAssign(asset, "approved", true)}
                      className="btn-outline !py-1 !px-2.5 !text-[11px]"
                    >
                      {t.setMainRoomBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    aria-label="Delete media asset"
                    className="ms-auto rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
