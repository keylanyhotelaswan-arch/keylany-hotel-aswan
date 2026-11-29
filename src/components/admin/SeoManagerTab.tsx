"use client";

import React, { useEffect, useState } from "react";
import { Globe, Search, Sparkles, Star, Trash2 } from "lucide-react";
import type { AdminLang } from "@/features/admin/admin-i18n";
import type {
  AnalyticsIntegrationSettings,
  GuestReview,
  SeoOverride,
  SeoRedirect,
} from "@/types/hotel";

export function SeoManagerTab({ lang = "en" }: { lang?: AdminLang }) {
  const isAr = lang === "ar";
  const [overrides, setOverrides] = useState<SeoOverride[]>([]);
  const [redirects, setRedirects] = useState<SeoRedirect[]>([]);
  const [reviews, setReviews] = useState<GuestReview[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsIntegrationSettings>({
    ga4MeasurementId: "",
    gscVerificationToken: "",
    gscSiteUrl: "",
    gbpUrl: "",
  });
  const [audit, setAudit] = useState<{
    totalPagesTracked: number;
    pagesMissingOverrides: string[];
    imagesMissingAlt: number;
    duplicateDescriptions: string[];
  } | null>(null);
  const [availableKeys, setAvailableKeys] = useState<string[]>([
    "/",
    "/rooms",
    "/tours",
    "/booking",
    "/about",
    "/contact",
  ]);

  const [selectedKey, setSelectedKey] = useState("/");
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [kwAr, setKwAr] = useState("");
  const [kwEn, setKwEn] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("/");
  const [robotsIndex, setRobotsIndex] = useState(true);

  const [redSource, setRedSource] = useState("");
  const [redTarget, setRedTarget] = useState("");

  const [revName, setRevName] = useState("");
  const [revCountry, setRevCountry] = useState("Egypt");
  const [revRating, setRevRating] = useState(5);
  const [revCommentAr, setRevCommentAr] = useState("");
  const [revCommentEn, setRevCommentEn] = useState("");

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  function loadPageIntoEditor(key: string, list: SeoOverride[]) {
    setSelectedKey(key);
    const match = list.find((o) => o.pageKey === key);
    setTitleAr(match?.title.ar || "");
    setTitleEn(match?.title.en || "");
    setDescAr(match?.description.ar || "");
    setDescEn(match?.description.en || "");
    setKwAr(match?.keywords.ar || "");
    setKwEn(match?.keywords.en || "");
    setCanonicalUrl(match?.canonicalUrl || key);
    setRobotsIndex(match ? match.robotsIndex : true);
  }

  async function reloadAll(keepKey = selectedKey) {
    const res = await fetch("/api/admin/seo");
    const json = await res.json();
    if (!res.ok || !json.ok) return;
    const d = json.data;
    setOverrides(d.overrides || []);
    setRedirects(d.redirects || []);
    setReviews(d.reviews || []);
    if (d.analytics) setAnalytics(d.analytics);
    if (d.audit) setAudit(d.audit);

    const dynamicKeys = [
      "/",
      "/rooms",
      "/tours",
      "/booking",
      "/about",
      "/contact",
      ...(d.rooms || []).map((r: { slug: string }) => `/rooms/${r.slug}`),
      ...(d.tours || []).map((t: { slug: string }) => `/tours/${t.slug}`),
    ];
    setAvailableKeys(Array.from(new Set(dynamicKeys)));
    loadPageIntoEditor(keepKey, d.overrides || []);
  }

  useEffect(() => {
    void reloadAll("/");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function handleGenerateSuggestion() {
    const cleanName = selectedKey === "/" ? "Downtown Aswan Hotel" : selectedKey.split("/").pop()?.replace(/-/g, " ") || "Keylany Hotel";
    if (!titleEn) {
      setTitleEn(`${cleanName} | Keylany Hotel Aswan, Egypt`);
    }
    if (!titleAr) {
      setTitleAr(`${cleanName} | فندق الكيلاني أسوان وسط البلد`);
    }
    if (!descEn) {
      setDescEn(
        `Explore ${cleanName} at Keylany Hotel Aswan in Downtown Aswan, Egypt. Private bathrooms, A/C, Wi-Fi, 24h reception, and direct WhatsApp booking.`
      );
    }
    if (!descAr) {
      setDescAr(
        `احجز ${cleanName} في فندق الكيلاني بوسط مدينة أسوان مع حمام خاص، تكييف، واي فاي مجاني، واستقبال 24 ساعة قريب من المحطة والسوق.`
      );
    }
    if (!kwEn) {
      setKwEn(`Keylany Hotel Aswan, ${cleanName} Aswan, Hotel in Aswan Downtown`);
    }
    if (!kwAr) {
      setKwAr(`فندق الكيلاني أسوان, ${cleanName}, فنادق وسط البلد أسوان`);
    }
    setMsg(
      isAr
        ? "تم توليد مقترح السيو — يرجى المراجعة والتعديل ثم الضغط على حفظ واعتماد."
        : "SEO draft suggestion populated. Review/edit and click Save & Approve."
    );
  }

  async function handleSaveOverride(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_override",
        pageKey: selectedKey,
        canonicalUrl,
        robotsIndex,
        title: { ar: titleAr, en: titleEn, de: titleEn, fr: titleEn, zh: titleEn },
        description: { ar: descAr, en: descEn, de: descEn, fr: descEn, zh: descEn },
        keywords: { ar: kwAr, en: kwEn, de: kwEn, fr: kwEn, zh: kwEn },
      }),
    });
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setErr(j.error || "Failed to save SEO override");
      return;
    }
    setMsg(isAr ? "تم اعتماد وحفظ إعدادات SEO للصفحة." : "SEO metadata approved and saved.");
    await reloadAll(selectedKey);
  }

  async function handleSaveAnalytics(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_analytics", ...analytics }),
    });
    const j = await res.json();
    if (!res.ok || !j.ok) {
      setErr(j.error || "Save failed");
      return;
    }
    setMsg(isAr ? "تم حفظ إعدادات Google Analytics وSearch Console." : "Google Analytics & Search Console settings saved.");
  }

  async function handleAddRedirect(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_redirect",
        sourcePath: redSource,
        targetPath: redTarget,
        statusCode: 301,
      }),
    });
    if (res.ok) {
      setRedSource("");
      setRedTarget("");
      await reloadAll(selectedKey);
    }
  }

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/seo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save_review",
        guestName: revName,
        guestCountry: revCountry,
        rating: Number(revRating),
        comment: {
          ar: revCommentAr || revCommentEn,
          en: revCommentEn || revCommentAr,
          de: revCommentEn || revCommentAr,
          fr: revCommentEn || revCommentAr,
          zh: revCommentEn || revCommentAr,
        },
        isFeatured: true,
        isActive: true,
      }),
    });
    if (res.ok) {
      setRevName("");
      setRevCommentAr("");
      setRevCommentEn("");
      setMsg(isAr ? "تمت إضافة تقييم النزيل." : "Guest review saved.");
      await reloadAll(selectedKey);
    }
  }

  return (
    <div className="space-y-8" data-testid="seo-manager-tab">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-navy-900 flex items-center gap-2">
            <Search className="h-6 w-6 text-gold-600" />
            {isAr ? "مدير السيو (SEO Manager) والتقييمات والتتبع" : "SEO Manager, Google Preview, Reviews & Analytics"}
          </h2>
          <p className="text-xs text-slate-500">
            {isAr
              ? "إدارة عناوين ووصف وكلمات كل صفحة وغرفة ومعاينة نتائج Google دون نشر أي محتوى غير معتمد."
              : "Control page Meta titles, descriptions, keywords, canonical URLs, redirects, authentic reviews, and Google Analytics / Search Console."}
          </p>
        </div>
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

      {/* SEO Audit Snapshot */}
      {audit && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{isAr ? "صفحات متتبعة" : "Tracked Pages"}</div>
            <div className="text-2xl font-bold text-navy-900">{audit.totalPagesTracked}</div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{isAr ? "تخصيصات SEO محفوظة" : "Saved SEO Overrides"}</div>
            <div className="text-2xl font-bold text-emerald-700">{overrides.length}</div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{isAr ? "صور بدون ALT" : "Images Missing ALT"}</div>
            <div className="text-2xl font-bold text-amber-700">{audit.imagesMissingAlt}</div>
          </div>
          <div className="card-hotel p-4">
            <div className="text-xs text-slate-500">{isAr ? "وصف مكرر" : "Duplicate Meta"}</div>
            <div className="text-2xl font-bold text-navy-900">{audit.duplicateDescriptions.length}</div>
          </div>
        </div>
      )}

      {/* Page SEO Editor + Google SERP Preview */}
      <form onSubmit={handleSaveOverride} className="card-hotel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-navy-900">
              {isAr ? "اختر الصفحة / الغرفة:" : "Select Page / Route:"}
            </label>
            <select
              value={selectedKey}
              onChange={(e) => loadPageIntoEditor(e.target.value, overrides)}
              className="input-hotel !w-auto"
            >
              {availableKeys.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleGenerateSuggestion}
            className="btn-outline !py-1.5 !px-3 !text-xs"
          >
            <Sparkles className="h-3.5 w-3.5 text-gold-600" />
            {isAr ? "توليد اقتراح سيو (مراجعة يدوية)" : "Generate Bilingual Draft"}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Meta Title (EN)</label>
            <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="input-hotel" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Meta Title (AR)</label>
            <input dir="rtl" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="input-hotel" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Meta Description (EN)</label>
            <textarea rows={2} value={descEn} onChange={(e) => setDescEn(e.target.value)} className="input-hotel" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Meta Description (AR)</label>
            <textarea rows={2} dir="rtl" value={descAr} onChange={(e) => setDescAr(e.target.value)} className="input-hotel" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Keywords (EN)</label>
            <input value={kwEn} onChange={(e) => setKwEn(e.target.value)} className="input-hotel" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Keywords (AR)</label>
            <input dir="rtl" value={kwAr} onChange={(e) => setKwAr(e.target.value)} className="input-hotel" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 items-center">
          <div>
            <label className="mb-1 block text-xs font-semibold">Canonical URL Path</label>
            <input dir="ltr" value={canonicalUrl} onChange={(e) => setCanonicalUrl(e.target.value)} className="input-hotel" />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold pt-4">
            <input type="checkbox" checked={robotsIndex} onChange={(e) => setRobotsIndex(e.target.checked)} />
            {isAr ? "السماح لمحركات البحث بالفهرسة (index, follow)" : "Allow Search Engine Indexing (index, follow)"}
          </label>
        </div>

        {/* Live Google Search Snippet Preview */}
        <div className="rounded-xl border border-sand-200 bg-sand-50 p-4 space-y-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            {isAr ? "معاينة نتيجة البحث على Google" : "Google Search Result Preview"}
          </div>
          <div className="text-xs text-emerald-700" dir="ltr">
            https://keylanyhotel.com{canonicalUrl || selectedKey}
          </div>
          <div className="text-base font-semibold text-blue-700">
            {(isAr ? titleAr : titleEn) || "Keylany Hotel Aswan | Hotel in Aswan Downtown, Egypt"}
          </div>
          <p className="text-xs text-slate-600">
            {(isAr ? descAr : descEn) || "Discover Keylany Hotel Aswan in downtown Aswan, Egypt..."}
          </p>
        </div>

        <button type="submit" className="btn-gold">
          {isAr ? "اعتماد وحفظ إعدادات SEO" : "Approve & Save SEO Metadata"}
        </button>
      </form>

      {/* Google Search Console & GA4 Settings (no fake stats) */}
      <form onSubmit={handleSaveAnalytics} className="card-hotel p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-serif text-xl font-semibold text-navy-900 flex items-center gap-2">
            <Globe className="h-5 w-5 text-gold-600" />
            Google Search Console & Google Analytics 4
          </h3>
          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              analytics.ga4MeasurementId
                ? "bg-emerald-50 text-emerald-800"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {analytics.ga4MeasurementId
              ? isAr
                ? `متصل: ${analytics.ga4MeasurementId}`
                : `Configured: ${analytics.ga4MeasurementId}`
              : isAr
                ? "غير مرتبط بعد — أدخل معرّف GA4 الحقيقي لتفعيل القياس"
                : "Not Connected — Enter real GA4 / GSC credentials to measure live traffic"}
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            dir="ltr"
            placeholder="GA4 Measurement ID (G-XXXXXXXX)"
            value={analytics.ga4MeasurementId}
            onChange={(e) => setAnalytics({ ...analytics, ga4MeasurementId: e.target.value })}
            className="input-hotel"
          />
          <input
            dir="ltr"
            placeholder="GSC Verification Meta Token"
            value={analytics.gscVerificationToken}
            onChange={(e) => setAnalytics({ ...analytics, gscVerificationToken: e.target.value })}
            className="input-hotel"
          />
          <input
            dir="ltr"
            placeholder="GSC Property URL"
            value={analytics.gscSiteUrl}
            onChange={(e) => setAnalytics({ ...analytics, gscSiteUrl: e.target.value })}
            className="input-hotel"
          />
          <input
            dir="ltr"
            placeholder="Google Business Profile URL"
            value={analytics.gbpUrl}
            onChange={(e) => setAnalytics({ ...analytics, gbpUrl: e.target.value })}
            className="input-hotel"
          />
        </div>
        <button type="submit" className="btn-primary !py-2 !text-xs">
          {isAr ? "حفظ مفاتيح الربط والتحقق" : "Save Analytics & Verification Settings"}
        </button>
      </form>

      {/* Authentic Guest Reviews + URL Redirects */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleAddReview} className="card-hotel p-5 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-navy-900 flex items-center gap-2">
            <Star className="h-4 w-4 text-gold-500" />
            {isAr ? "إدارة تقييمات النزلاء الحقيقية" : "Authentic Guest Reviews Manager"}
          </h3>
          <div className="grid grid-cols-3 gap-2">
            <input required placeholder={isAr ? "اسم الضيف" : "Guest Name"} value={revName} onChange={(e) => setRevName(e.target.value)} className="input-hotel" />
            <input placeholder={isAr ? "البلد" : "Country"} value={revCountry} onChange={(e) => setRevCountry(e.target.value)} className="input-hotel" />
            <select value={revRating} onChange={(e) => setRevRating(Number(e.target.value))} className="input-hotel">
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} ★</option>
              ))}
            </select>
          </div>
          <textarea rows={2} required placeholder={isAr ? "التعليق بالعربية" : "Review comment (EN)"} value={isAr ? revCommentAr : revCommentEn} onChange={(e) => (isAr ? setRevCommentAr(e.target.value) : setRevCommentEn(e.target.value))} className="input-hotel" />
          <button type="submit" className="btn-outline !py-1.5 !text-xs">
            {isAr ? "إضافة تقييم نزيل حقيقي" : "Add Verified Guest Review"}
          </button>
          <div className="divide-y divide-sand-100 text-xs max-h-40 overflow-y-auto">
            {reviews.map((rev) => (
              <div key={rev.id} className="flex items-center justify-between py-2">
                <span>
                  <strong>{rev.guestName}</strong> ({rev.guestCountry}) · {rev.rating}★
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/seo?reviewId=${rev.id}`, { method: "DELETE" });
                    await reloadAll(selectedKey);
                  }}
                  className="text-rose-600 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>

        <form onSubmit={handleAddRedirect} className="card-hotel p-5 space-y-3">
          <h3 className="font-serif text-lg font-semibold text-navy-900">
            {isAr ? "إدارة التحويلات (301 Redirects)" : "URL Redirects Manager (301)"}
          </h3>
          <div className="flex gap-2">
            <input dir="ltr" required placeholder="/old-path" value={redSource} onChange={(e) => setRedSource(e.target.value)} className="input-hotel" />
            <input dir="ltr" required placeholder="/rooms/single-room" value={redTarget} onChange={(e) => setRedTarget(e.target.value)} className="input-hotel" />
            <button type="submit" className="btn-primary !px-3 !text-xs shrink-0">
              {isAr ? "إضافة" : "Add"}
            </button>
          </div>
          <div className="divide-y divide-sand-100 text-xs max-h-48 overflow-y-auto">
            {redirects.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-2">
                <span dir="ltr" className="font-mono">
                  {r.sourcePath} → {r.targetPath} ({r.statusCode})
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/seo?redirectId=${r.id}`, { method: "DELETE" });
                    await reloadAll(selectedKey);
                  }}
                  className="text-rose-600 p-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </form>
      </div>
    </div>
  );
}
