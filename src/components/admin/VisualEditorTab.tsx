"use client";

import React, { useState } from "react";
import { CheckCircle2, Eye, History, RotateCcw, Save } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import type { SiteContentVersion, VisualSiteContent } from "@/types/hotel";

export function VisualEditorTab({
  initialVersions,
  canPublish,
  lang = "en",
  onPublished,
}: {
  initialVersions: SiteContentVersion[];
  canPublish: boolean;
  lang?: AdminLang;
  onPublished: () => void;
}) {
  const t = ADMIN_I18N[lang].visualCms;
  const [versions, setVersions] = useState<SiteContentVersion[]>(initialVersions);
  const currentPublished =
    versions.find((v) => v.status === "published") || versions[0];

  const [label, setLabel] = useState("Homepage & Promo Update");
  const [content, setContent] = useState<VisualSiteContent>(
    currentPublished.content
  );
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  async function reloadVersions() {
    const res = await fetch("/api/admin/cms");
    const data = await res.json();
    if (res.ok && data.ok) {
      setVersions(data.data.versions);
    }
  }

  async function handleSaveDraft(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setErr(null);
    try {
      const res = await fetch("/api/admin/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label, content }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Failed to save draft");
      }
      setMsg(
        `Draft v${data.data.version.versionNumber} saved (pricing & bookings untouched).`
      );
      await reloadVersions();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to save draft");
    } finally {
      setSaving(false);
    }
  }

  async function handlePublishOrRollback(
    versionId: string,
    action: "publish" | "rollback"
  ) {
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/cms", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ versionId, action }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Action failed");
      return;
    }
    setMsg(
      action === "publish"
        ? `Published version v${data.data.version.versionNumber} live.`
        : `Rolled back live site to version v${data.data.version.versionNumber}.`
    );
    await reloadVersions();
    onPublished();
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-navy-900">
          {t.title}
        </h2>
        <p className="text-xs text-slate-500">{t.subtitle}</p>
      </div>

      {(msg || err) && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            err ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {err || msg}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Editor Form */}
        <form
          onSubmit={handleSaveDraft}
          className="card-hotel p-6 space-y-4 lg:col-span-7"
        >
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {t.draftLabel}
            </label>
            <input
              required
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="input-hotel"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.heroTitleEn}
              </label>
              <input
                required
                value={content.heroTitle.en}
                onChange={(e) =>
                  setContent({
                    ...content,
                    heroTitle: { ...content.heroTitle, en: e.target.value },
                  })
                }
                className="input-hotel"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.heroTitleAr}
              </label>
              <input
                required
                dir="rtl"
                value={content.heroTitle.ar}
                onChange={(e) =>
                  setContent({
                    ...content,
                    heroTitle: { ...content.heroTitle, ar: e.target.value },
                  })
                }
                className="input-hotel"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.heroSubEn}
              </label>
              <textarea
                rows={2}
                value={content.heroSubtitle.en}
                onChange={(e) =>
                  setContent({
                    ...content,
                    heroSubtitle: { ...content.heroSubtitle, en: e.target.value },
                  })
                }
                className="input-hotel"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.heroSubAr}
              </label>
              <textarea
                rows={2}
                dir="rtl"
                value={content.heroSubtitle.ar}
                onChange={(e) =>
                  setContent({
                    ...content,
                    heroSubtitle: { ...content.heroSubtitle, ar: e.target.value },
                  })
                }
                className="input-hotel"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.promoEn}
              </label>
              <input
                value={content.promotionalBanner.en}
                onChange={(e) =>
                  setContent({
                    ...content,
                    promotionalBanner: {
                      ...content.promotionalBanner,
                      en: e.target.value,
                    },
                  })
                }
                className="input-hotel"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.promoAr}
              </label>
              <input
                dir="rtl"
                value={content.promotionalBanner.ar}
                onChange={(e) =>
                  setContent({
                    ...content,
                    promotionalBanner: {
                      ...content.promotionalBanner,
                      ar: e.target.value,
                    },
                  })
                }
                className="input-hotel"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 items-center">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                {t.heroImgPath}
              </label>
              <input
                value={content.heroImageUrl}
                onChange={(e) =>
                  setContent({ ...content, heroImageUrl: e.target.value })
                }
                className="input-hotel"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4">
              <input
                type="checkbox"
                checked={content.promotionalActive}
                onChange={(e) =>
                  setContent({
                    ...content,
                    promotionalActive: e.target.checked,
                  })
                }
              />
              {t.enablePromo}
            </label>
          </div>

          <button
            type="submit"
            disabled={saving}
            data-testid="save-cms-draft-btn"
            className="btn-primary"
          >
            <Save className="h-4 w-4" />
            {saving ? t.savingDraft : t.saveDraftBtn}
          </button>
        </form>

        {/* Live Visual Preview */}
        <div className="card-hotel overflow-hidden lg:col-span-5 flex flex-col">
          <div className="border-b border-sand-200 bg-sand-50 px-4 py-2.5 text-xs font-semibold text-navy-900 flex items-center gap-2">
            <Eye className="h-4 w-4 text-gold-600" />
            {t.previewTitle}
          </div>
          {content.promotionalActive && (
            <div className="bg-navy-950 px-3 py-1.5 text-center text-[11px] font-medium text-gold-200">
              {lang === "ar" ? content.promotionalBanner.ar : content.promotionalBanner.en}
            </div>
          )}
          <div className="bg-navy-900 p-6 text-white space-y-3 flex-1">
            <span className="inline-block rounded-full border border-gold-400/40 px-2.5 py-0.5 text-[10px] uppercase tracking-widest text-gold-300">
              {lang === "ar" ? content.heroEyebrow.ar : content.heroEyebrow.en}
            </span>
            <h3 className="font-serif text-2xl font-semibold leading-snug">
              {lang === "ar" ? content.heroTitle.ar : content.heroTitle.en}
            </h3>
            <p className="text-xs leading-relaxed text-sand-200">
              {lang === "ar" ? content.heroSubtitle.ar : content.heroSubtitle.en}
            </p>
            <div className="overflow-hidden rounded-xl border border-gold-400/30 bg-navy-800 mt-3">
              <img
                src={content.heroImageUrl}
                alt="Hero preview"
                className="aspect-[16/9] w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Version History & Rollback */}
      <div className="card-hotel p-6 space-y-4">
        <h3 className="font-serif text-xl font-semibold text-navy-900 flex items-center gap-2">
          <History className="h-5 w-5 text-gold-600" />
          {t.historyTitle}
        </h3>

        <div className="divide-y divide-sand-200">
          {versions.map((ver) => (
            <div
              key={ver.id}
              className="py-3.5 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-navy-900">
                    v{ver.versionNumber}
                  </span>
                  <strong className="text-sm text-navy-900">{ver.label}</strong>
                  <Badge
                    variant={
                      ver.status === "published"
                        ? "success"
                        : ver.status === "draft"
                          ? "warning"
                          : "sand"
                    }
                  >
                    {ver.status}
                  </Badge>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {lang === "ar" ? ver.content.heroTitle.ar : ver.content.heroTitle.en}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={`/?previewVersion=${ver.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline !py-1 !px-3 !text-xs"
                >
                  <Eye className="h-3.5 w-3.5" /> {t.previewBtn}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setContent(ver.content);
                    setLabel(`${ver.label} (Copy)`);
                  }}
                  className="btn-outline !py-1 !px-3 !text-xs"
                >
                  {t.loadEditorBtn}
                </button>
                {canPublish && ver.status === "draft" && (
                  <button
                    type="button"
                    data-testid={`publish-version-${ver.versionNumber}`}
                    onClick={() => handlePublishOrRollback(ver.id, "publish")}
                    className="btn-gold !py-1 !px-3 !text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {t.publishBtn}
                  </button>
                )}
                {canPublish && ver.status === "archived" && (
                  <button
                    type="button"
                    onClick={() => handlePublishOrRollback(ver.id, "rollback")}
                    className="btn-primary !py-1 !px-3 !text-xs"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> {t.rollbackBtn}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
