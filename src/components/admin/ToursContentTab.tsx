"use client";

import React, { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { ADMIN_I18N, type AdminLang } from "@/features/admin/admin-i18n";
import type {
  FaqItem,
  GalleryImage,
  HotelProfileSettings,
  TourBookingRequest,
  TourItem,
} from "@/types/hotel";

export function ToursContentTab({
  initialTours,
  initialGallery,
  initialFaqs,
  initialProfile,
  canEditTours,
  canEditGallery,
  canEditContent,
  canEditSettings,
  lang = "en",
  onChanged,
}: {
  initialTours: TourItem[];
  initialGallery: GalleryImage[];
  initialFaqs: FaqItem[];
  initialProfile: HotelProfileSettings;
  canEditTours: boolean;
  canEditGallery: boolean;
  canEditContent: boolean;
  canEditSettings: boolean;
  lang?: AdminLang;
  onChanged: () => void;
}) {
  const t = ADMIN_I18N[lang].toursContent;
  const [tours, setTours] = useState(initialTours);
  const [tourRequests, setTourRequests] = useState<TourBookingRequest[]>([]);
  const [gallery, setGallery] = useState(initialGallery);
  const [faqs, setFaqs] = useState(initialFaqs);
  const [profile, setProfile] = useState(initialProfile);

  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  // Tour form
  const [tId, setTId] = useState<string | undefined>(initialTours[0]?.id);
  const [tSlug, setTSlug] = useState(initialTours[0]?.slug || "");
  const [tCat, setTCat] = useState<"sightseeing" | "transfer">(
    initialTours[0]?.category || "sightseeing"
  );
  const [tTitleEn, setTTitleEn] = useState(initialTours[0]?.titles.en || "");
  const [tTitleAr, setTTitleAr] = useState(initialTours[0]?.titles.ar || "");
  const [tDescEn, setTDescEn] = useState(initialTours[0]?.descriptions.en || "");
  const [tDescAr, setTDescAr] = useState(initialTours[0]?.descriptions.ar || "");
  const [tPrice, setTPrice] = useState(initialTours[0]?.price ?? 25);
  const [tPrivatePrice, setTPrivatePrice] = useState<number>(
    initialTours[0]?.privatePrice ?? 45
  );
  const [tCurrency, setTCurrency] = useState<"USD" | "EGP">(
    initialTours[0]?.currency ?? "USD"
  );
  const [tDurationEn, setTDurationEn] = useState(
    initialTours[0]?.duration?.en || "Half Day"
  );
  const [tDurationAr, setTDurationAr] = useState(
    initialTours[0]?.duration?.ar || "نصف يوم"
  );
  const [tDepartureTime, setTDepartureTime] = useState(
    initialTours[0]?.departureTime || "08:00 AM"
  );
  const [tMaxGuests, setTMaxGuests] = useState(initialTours[0]?.maxGuests ?? 12);
  const [tAvailableSeats, setTAvailableSeats] = useState(
    initialTours[0]?.availableSeats ?? 12
  );
  const [tIncludesEn, setTIncludesEn] = useState(
    initialTours[0]?.includes?.en || ""
  );
  const [tIncludesAr, setTIncludesAr] = useState(
    initialTours[0]?.includes?.ar || ""
  );
  const [tExcludesEn, setTExcludesEn] = useState(
    initialTours[0]?.excludes?.en || ""
  );
  const [tExcludesAr, setTExcludesAr] = useState(
    initialTours[0]?.excludes?.ar || ""
  );
  const [tImageUrl, setTImageUrl] = useState(
    initialTours[0]?.imageUrl || "/images/tours/tour-placeholder.svg"
  );
  const [tUnitEn, setTUnitEn] = useState(
    initialTours[0]?.pricingUnit.en || "per tour"
  );
  const [tActive, setTActive] = useState(initialTours[0]?.isActive ?? true);

  // Gallery upload
  const [gCat, setGCat] = useState<GalleryImage["category"]>("gallery");
  const [gTitleEn, setGTitleEn] = useState("");
  const [gTitleAr, setGTitleAr] = useState("");

  // FAQ form
  const [fQEn, setFQEn] = useState("");
  const [fQAr, setFQAr] = useState("");
  const [fAEn, setFAEn] = useState("");
  const [fAAr, setFAAr] = useState("");

  function loadTour(t: TourItem | null) {
    setTId(t?.id);
    setTSlug(t?.slug || "");
    setTCat(t?.category || "sightseeing");
    setTTitleEn(t?.titles.en || "");
    setTTitleAr(t?.titles.ar || "");
    setTDescEn(t?.descriptions.en || "");
    setTDescAr(t?.descriptions.ar || "");
    setTPrice(t?.price ?? 25);
    setTPrivatePrice(t?.privatePrice ?? Math.round((t?.price ?? 25) * 1.8));
    setTCurrency(t?.currency ?? "USD");
    setTDurationEn(t?.duration?.en || "Half Day");
    setTDurationAr(t?.duration?.ar || "نصف يوم");
    setTDepartureTime(t?.departureTime || "08:00 AM");
    setTMaxGuests(t?.maxGuests ?? 12);
    setTAvailableSeats(t?.availableSeats ?? 12);
    setTIncludesEn(t?.includes?.en || "");
    setTIncludesAr(t?.includes?.ar || "");
    setTExcludesEn(t?.excludes?.en || "");
    setTExcludesAr(t?.excludes?.ar || "");
    setTImageUrl(t?.imageUrl || "/images/tours/tour-placeholder.svg");
    setTUnitEn(t?.pricingUnit.en || "per tour");
    setTActive(t?.isActive ?? true);
  }

  async function refreshAll() {
    const [tRes, gRes, cRes] = await Promise.all([
      fetch("/api/admin/tours?requests=true"),
      fetch("/api/admin/gallery"),
      fetch("/api/admin/content"),
    ]);
    const tJson = await tRes.json();
    const gJson = await gRes.json();
    const cJson = await cRes.json();
    if (tJson.ok) {
      setTours(tJson.data.tours);
      if (Array.isArray(tJson.data.requests)) {
        setTourRequests(tJson.data.requests);
      }
    }
    if (gJson.ok) setGallery(gJson.data.images);
    if (cJson.ok) {
      setFaqs(cJson.data.faqs);
      setProfile(cJson.data.profile);
    }
    onChanged();
  }

  React.useEffect(() => {
    if (canEditTours) {
      fetch("/api/admin/tours?requests=true")
        .then((r) => r.json())
        .then((j) => {
          if (j.ok && Array.isArray(j.data?.requests)) {
            setTourRequests(j.data.requests);
          }
        })
        .catch(() => {});
    }
  }, [canEditTours]);

  async function handleSaveTour(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/tours", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: tId,
        slug: tSlug,
        category: tCat,
        titles: {
          ar: tTitleAr || tTitleEn,
          en: tTitleEn,
          de: tTitleEn,
          fr: tTitleEn,
          zh: tTitleEn,
        },
        descriptions: {
          ar: tDescAr || tDescEn,
          en: tDescEn,
          de: tDescEn,
          fr: tDescEn,
          zh: tDescEn,
        },
        notes: { ar: "", en: "", de: "", fr: "", zh: "" },
        price: Number(tPrice),
        privatePrice: Number(tPrivatePrice) > 0 ? Number(tPrivatePrice) : null,
        currency: tCurrency,
        pricingUnit: {
          ar: tUnitEn,
          en: tUnitEn,
          de: tUnitEn,
          fr: tUnitEn,
          zh: tUnitEn,
        },
        duration: {
          ar: tDurationAr || tDurationEn,
          en: tDurationEn,
          de: tDurationEn,
          fr: tDurationEn,
          zh: tDurationEn,
        },
        departureTime: tDepartureTime || null,
        maxGuests: Number(tMaxGuests || 12),
        availableSeats: Number(tAvailableSeats || 12),
        includes: {
          ar: tIncludesAr || tIncludesEn,
          en: tIncludesEn,
          de: tIncludesEn,
          fr: tIncludesEn,
          zh: tIncludesEn,
        },
        excludes: {
          ar: tExcludesAr || tExcludesEn,
          en: tExcludesEn,
          de: tExcludesEn,
          fr: tExcludesEn,
          zh: tExcludesEn,
        },
        imageUrl: tImageUrl || "/images/tours/tour-placeholder.svg",
        isActive: tActive,
        sortOrder: tours.length + 1,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Failed to save tour");
      return;
    }
    setMsg("Tour listing saved.");
    await refreshAll();
  }

  async function handleDeleteTour(id: string) {
    await fetch(`/api/admin/tours?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    loadTour(null);
    await refreshAll();
  }

  async function handleGalleryUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg(null);
    setErr(null);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", gCat);
    fd.append("titleEn", gTitleEn || file.name);
    fd.append("titleAr", gTitleAr || gTitleEn || file.name);

    const res = await fetch("/api/admin/gallery", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Upload failed");
      return;
    }
    setGTitleEn("");
    setGTitleAr("");
    setMsg("Image uploaded to gallery.");
    await refreshAll();
  }

  async function handleDeleteGallery(id: string) {
    await fetch(`/api/admin/gallery?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    await refreshAll();
  }

  async function handleSaveFaq(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questions: {
          ar: fQAr || fQEn,
          en: fQEn,
          de: fQEn,
          fr: fQEn,
          zh: fQEn,
        },
        answers: {
          ar: fAAr || fAEn,
          en: fAEn,
          de: fAEn,
          fr: fAEn,
          zh: fAEn,
        },
        isActive: true,
        sortOrder: faqs.length + 1,
      }),
    });
    if (res.ok) {
      setFQEn("");
      setFQAr("");
      setFAEn("");
      setFAAr("");
      setMsg("FAQ added.");
      await refreshAll();
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setErr(null);
    const res = await fetch("/api/admin/content", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      setErr(data.error || "Cannot update settings");
      return;
    }
    setMsg("Hotel profile settings saved.");
    await refreshAll();
  }

  return (
    <div className="space-y-10">
      {(msg || err) && (
        <div
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            err ? "bg-rose-50 text-rose-700" : "bg-emerald-50 text-emerald-800"
          }`}
        >
          {err || msg}
        </div>
      )}

      {/* Tours Management */}
      {canEditTours && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-navy-900">
              {t.toursTitle}
            </h2>
            <button
              type="button"
              onClick={() => loadTour(null)}
              className="btn-outline !py-1.5 !text-xs"
            >
              <Plus className="h-3.5 w-3.5" /> {t.newTourBtn}
            </button>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="space-y-2 max-h-[380px] overflow-y-auto lg:col-span-5">
              {tours.map((tour) => (
                <div
                  key={tour.id}
                  onClick={() => loadTour(tour)}
                  className={`cursor-pointer rounded-xl border p-3 flex items-center justify-between ${
                    tId === tour.id
                      ? "border-navy-900 bg-sand-50"
                      : "border-sand-200 bg-white"
                  }`}
                >
                  <div>
                    <div className="text-sm font-semibold text-navy-900">
                      {lang === "ar" ? tour.titles.ar : tour.titles.en}
                    </div>
                    <div className="text-xs text-slate-500">
                      ${tour.price} · {tour.category}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteTour(tour.id);
                    }}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleSaveTour}
              className="card-hotel p-6 space-y-3 lg:col-span-7"
            >
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.slug}</label>
                  <input
                    required
                    value={tSlug}
                    onChange={(e) => setTSlug(e.target.value)}
                    className="input-hotel"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.category}</label>
                  <select
                    value={tCat}
                    onChange={(e) =>
                      setTCat(e.target.value as "sightseeing" | "transfer")
                    }
                    className="input-hotel"
                  >
                    <option value="sightseeing">{t.sightseeing}</option>
                    <option value="transfer">{t.transfer}</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.priceUsd}</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={tPrice}
                    onChange={(e) => setTPrice(Number(e.target.value))}
                    className="input-hotel"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.titleEn}</label>
                  <input
                    required
                    value={tTitleEn}
                    onChange={(e) => setTTitleEn(e.target.value)}
                    className="input-hotel"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.titleAr}</label>
                  <input
                    required
                    dir="rtl"
                    value={tTitleAr}
                    onChange={(e) => setTTitleAr(e.target.value)}
                    className="input-hotel"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">{t.unitEn}</label>
                  <input
                    required
                    value={tUnitEn}
                    onChange={(e) => setTUnitEn(e.target.value)}
                    className="input-hotel"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={tActive}
                      onChange={(e) => setTActive(e.target.checked)}
                    />
                    {t.visiblePublicly}
                  </label>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "العملة" : "Currency"}
                  </label>
                  <select
                    value={tCurrency}
                    onChange={(e) => setTCurrency(e.target.value as "USD" | "EGP")}
                    className="input-hotel"
                  >
                    <option value="USD">USD</option>
                    <option value="EGP">EGP</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "سعر الرحلة الخاصة" : "Private Price"}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={tPrivatePrice}
                    onChange={(e) => setTPrivatePrice(Number(e.target.value))}
                    className="input-hotel"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "موعد الانطلاق" : "Departure"}
                  </label>
                  <input
                    value={tDepartureTime}
                    onChange={(e) => setTDepartureTime(e.target.value)}
                    className="input-hotel"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "المقاعد المتاحة / الحد" : "Seats / Max"}
                  </label>
                  <div className="flex gap-1">
                    <input
                      type="number"
                      min={0}
                      value={tAvailableSeats}
                      onChange={(e) => setTAvailableSeats(Number(e.target.value))}
                      className="input-hotel !px-2"
                    />
                    <input
                      type="number"
                      min={1}
                      value={tMaxGuests}
                      onChange={(e) => setTMaxGuests(Number(e.target.value))}
                      className="input-hotel !px-2"
                    />
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "المدة (إنجليزي / عربي)" : "Duration (EN)"}
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={tDurationEn}
                      onChange={(e) => setTDurationEn(e.target.value)}
                      placeholder="Half Day"
                      className="input-hotel"
                    />
                    <input
                      dir="rtl"
                      value={tDurationAr}
                      onChange={(e) => setTDurationAr(e.target.value)}
                      placeholder="نصف يوم"
                      className="input-hotel"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "صورة الرحلة" : "Tour Image URL / Upload"}
                  </label>
                  <div className="flex gap-2">
                    <input
                      dir="ltr"
                      value={tImageUrl}
                      onChange={(e) => setTImageUrl(e.target.value)}
                      className="input-hotel"
                    />
                    <label className="btn-outline !px-2.5 !py-1 !text-xs cursor-pointer shrink-0">
                      <Upload className="h-3.5 w-3.5" />
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          const fd = new FormData();
                          fd.append("file", f);
                          fd.append("category", "tours");
                          fd.append("titleEn", tTitleEn || f.name);
                          fd.append("titleAr", tTitleAr || tTitleEn || f.name);
                          const r = await fetch("/api/admin/gallery", { method: "POST", body: fd });
                          const j = await r.json();
                          if (r.ok && j.ok) {
                            setTImageUrl(j.data.imageUrl);
                            setMsg("Tour image uploaded.");
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {t.descEn}
                  </label>
                  <textarea
                    rows={2}
                    value={tDescEn}
                    onChange={(e) => setTDescEn(e.target.value)}
                    className="input-hotel"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "الوصف (عربي)" : "Description (AR)"}
                  </label>
                  <textarea
                    rows={2}
                    dir="rtl"
                    value={tDescAr}
                    onChange={(e) => setTDescAr(e.target.value)}
                    className="input-hotel"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "ما يشمله السعر (AR)" : "Includes (EN)"}
                  </label>
                  <input
                    value={lang === "ar" ? tIncludesAr : tIncludesEn}
                    onChange={(e) =>
                      lang === "ar"
                        ? setTIncludesAr(e.target.value)
                        : setTIncludesEn(e.target.value)
                    }
                    className="input-hotel"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold">
                    {lang === "ar" ? "ما لا يشمله السعر (AR)" : "Excludes (EN)"}
                  </label>
                  <input
                    value={lang === "ar" ? tExcludesAr : tExcludesEn}
                    onChange={(e) =>
                      lang === "ar"
                        ? setTExcludesAr(e.target.value)
                        : setTExcludesEn(e.target.value)
                    }
                    className="input-hotel"
                  />
                </div>
              </div>

              <button type="submit" className="btn-primary">
                {t.saveTourBtn}
              </button>
            </form>
          </div>

          <div className="card-hotel p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-navy-900">
                {lang === "ar" ? "طلبات الرحلات والانتقالات الواردة" : "Incoming Tour & Transfer Requests"}
              </h3>
              <span className="text-xs font-semibold text-slate-500">
                {tourRequests.length}
              </span>
            </div>
            {tourRequests.length === 0 ? (
              <p className="text-xs text-slate-500">
                {lang === "ar"
                  ? "لا توجد طلبات رحلات أو انتقالات واردة حالياً."
                  : "No incoming tour or transfer requests yet."}
              </p>
            ) : (
              <div className="divide-y divide-sand-100 text-xs">
                {tourRequests.map((req) => (
                  <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                    <div>
                      <strong className="font-mono text-navy-900">{req.referenceCode}</strong> ·{" "}
                      <span className="font-semibold">{req.guestName}</span> ({req.guestPhone}) ·{" "}
                      <span>{req.tourTitleSnapshot}</span>
                      <div className="text-slate-500">
                        {req.serviceDate} · {req.guestsCount} {lang === "ar" ? "أفراد" : "guests"}
                        {req.pickupLocation ? ` · ${req.pickupLocation} → ${req.destination}` : ""}
                        {req.linkedBookingRef ? ` · Room Ref: ${req.linkedBookingRef}` : ""}
                      </div>
                    </div>
                    <select
                      value={req.status}
                      onChange={async (e) => {
                        await fetch("/api/tours/requests", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ id: req.id, status: e.target.value }),
                        });
                        await refreshAll();
                      }}
                      className="input-hotel !w-auto !py-1 !text-xs"
                    >
                      <option value="pending">pending</option>
                      <option value="confirmed">confirmed</option>
                      <option value="completed">completed</option>
                      <option value="cancelled">cancelled</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Gallery & Image Import */}
      {canEditGallery && (
        <section className="space-y-4 border-t border-sand-200 pt-8">
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {t.galleryTitle}
          </h2>

          <div className="card-hotel p-5 grid gap-3 sm:grid-cols-4 items-end">
            <div>
              <label className="mb-1 block text-xs font-semibold">{t.category}</label>
              <select
                value={gCat}
                onChange={(e) =>
                  setGCat(e.target.value as GalleryImage["category"])
                }
                className="input-hotel"
              >
                <option value="hotel">hotel</option>
                <option value="rooms">rooms</option>
                <option value="gallery">gallery</option>
                <option value="tours">tours</option>
                <option value="branding">branding</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{t.titleEn}</label>
              <input
                value={gTitleEn}
                onChange={(e) => setGTitleEn(e.target.value)}
                className="input-hotel"
                placeholder="Lobby / Room View"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold">{t.titleAr}</label>
              <input
                dir="rtl"
                value={gTitleAr}
                onChange={(e) => setGTitleAr(e.target.value)}
                className="input-hotel"
              />
            </div>
            <label className="btn-gold cursor-pointer justify-center">
              <Upload className="h-4 w-4" /> {t.uploadPhotoBtn}
              <input
                type="file"
                accept="image/*,.heic,.heif,.avif,.jfif,.bmp,.tif,.tiff,.gif,.webp,.png,.jpg,.jpeg,.svg"
                onChange={handleGalleryUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((img) => (
              <div key={img.id} className="card-hotel overflow-hidden">
                <img
                  src={img.imageUrl}
                  alt={img.title.en}
                  className="aspect-[16/10] w-full object-cover bg-sand-100"
                />
                <div className="p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-gold-700">
                      {img.category} {img.isPlaceholder ? "· Placeholder" : ""}
                    </div>
                    <div className="text-xs font-medium text-navy-900 truncate max-w-[140px]">
                      {lang === "ar" ? img.title.ar || img.title.en : img.title.en}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteGallery(img.id)}
                    className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FAQs & Hotel Settings */}
      {canEditContent && (
        <section className="space-y-4 border-t border-sand-200 pt-8">
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {t.faqTitle}
          </h2>
          <form onSubmit={handleSaveFaq} className="card-hotel p-5 grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Question (EN)"
              value={fQEn}
              onChange={(e) => setFQEn(e.target.value)}
              className="input-hotel"
            />
            <input
              dir="rtl"
              placeholder="السؤال (AR)"
              value={fQAr}
              onChange={(e) => setFQAr(e.target.value)}
              className="input-hotel"
            />
            <textarea
              required
              rows={2}
              placeholder="Answer (EN)"
              value={fAEn}
              onChange={(e) => setFAEn(e.target.value)}
              className="input-hotel"
            />
            <textarea
              rows={2}
              dir="rtl"
              placeholder="الإجابة (AR)"
              value={fAAr}
              onChange={(e) => setFAAr(e.target.value)}
              className="input-hotel"
            />
            <div className="sm:col-span-2">
              <button type="submit" className="btn-primary">
                {t.addFaqBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {canEditSettings && (
        <section className="space-y-4 border-t border-sand-200 pt-8">
          <h2 className="font-serif text-2xl font-semibold text-navy-900">
            {t.settingsTitle}
          </h2>
          <form onSubmit={handleSaveSettings} className="card-hotel p-6 space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.receptionPhone}</label>
                <input
                  dir="ltr"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.checkIn}</label>
                <input
                  value={profile.checkIn}
                  onChange={(e) => setProfile({ ...profile, checkIn: e.target.value })}
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">{t.checkOut}</label>
                <input
                  value={profile.checkOut}
                  onChange={(e) => setProfile({ ...profile, checkOut: e.target.value })}
                  className="input-hotel"
                />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Facebook URL (optional)</label>
                <input
                  value={profile.facebookUrl || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, facebookUrl: e.target.value })
                  }
                  className="input-hotel"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Instagram URL (optional)</label>
                <input
                  value={profile.instagramUrl || ""}
                  onChange={(e) =>
                    setProfile({ ...profile, instagramUrl: e.target.value })
                  }
                  className="input-hotel"
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input
                type="checkbox"
                checked={Boolean(profile.promotionActive)}
                onChange={(e) =>
                  setProfile({ ...profile, promotionActive: e.target.checked })
                }
              />
              {t.showPromoBanner}
            </label>
            <div>
              <button type="submit" className="btn-gold">
                {t.saveSettingsBtn}
              </button>
            </div>
          </form>
        </section>
      )}
    </div>
  );
}
