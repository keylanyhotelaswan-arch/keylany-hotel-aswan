"use client";

import React, { useState } from "react";
import { CheckCircle2, MessageCircle, Share2 } from "lucide-react";
import type { Locale, TourBookingRequest, TourItem } from "@/types/hotel";

export function TourAndTransferBooking({
  mode,
  tour,
  locale,
}: {
  mode: "sightseeing" | "transfer";
  tour?: TourItem;
  locale: Locale;
}) {
  const isAr = locale === "ar";
  const tomorrow = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");
  const [linkedRef, setLinkedRef] = useState("");
  const [serviceDate, setServiceDate] = useState(tomorrow);
  const [guestsCount, setGuestsCount] = useState(2);
  const [isPrivate, setIsPrivate] = useState(false);
  const [pickupLocation, setPickupLocation] = useState(
    mode === "transfer" ? (isAr ? "مطار أسوان الدولي" : "Aswan Airport (ASW)") : ""
  );
  const [destination, setDestination] = useState(
    mode === "transfer"
      ? isAr
        ? "فندق الكيلاني – وسط البلد"
        : "Keylany Hotel Aswan"
      : ""
  );
  const [vehicleType, setVehicleType] = useState("Private Sedan / A/C Car");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{
    request: TourBookingRequest;
    whatsappUrl: string;
  } | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);

  const unitPrice = tour?.price ?? 0;
  const privPrice = tour?.privatePrice ?? unitPrice;
  const liveEstimate = tour
    ? isPrivate
      ? privPrice
      : unitPrice * guestsCount
    : null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/tours/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requestType: mode,
          tourId: tour?.id ?? null,
          tourTitleSnapshot: tour
            ? `${tour.titles.en} (${tour.titles.ar})`
            : isAr
              ? "طلب توصيل وانتقال خاص"
              : "Custom Airport / Station Transfer",
          linkedBookingRef: linkedRef || null,
          guestName,
          guestPhone,
          serviceDate,
          guestsCount,
          isPrivate,
          pickupLocation: mode === "transfer" ? pickupLocation : null,
          destination: mode === "transfer" ? destination : null,
          vehicleType: mode === "transfer" ? vehicleType : null,
          notes: notes || null,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Failed to submit request");
      }
      setDone(json.data);
    } catch (ex) {
      setError(ex instanceof Error ? ex.message : "Request failed");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleShare() {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedShare(true);
      setTimeout(() => setCopiedShare(false), 2000);
    } catch {
      // ignore clipboard restriction
    }
  }

  if (done) {
    return (
      <div className="card-hotel p-6 space-y-4 border-emerald-300 bg-emerald-50/40">
        <div className="flex items-center gap-3 text-emerald-800">
          <CheckCircle2 className="h-6 w-6 shrink-0" />
          <div>
            <div className="font-bold">
              {isAr ? "تم تسجيل طلبك بنجاح" : "Request Submitted"}
            </div>
            <div className="text-xs font-mono">Ref: {done.request.referenceCode}</div>
          </div>
        </div>
        <a
          href={done.whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold w-full"
        >
          <MessageCircle className="h-4 w-4" />
          {isAr ? "إرسال التفاصيل عبر واتساب الاستقبال" : "Send Details via WhatsApp"}
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card-hotel p-6 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-serif text-xl font-semibold text-navy-900">
          {mode === "transfer"
            ? isAr
              ? "طلب حجز انتقال / توصيل مباشر"
              : "Book Airport, Station or City Transfer"
            : isAr
              ? "حجز هذه الرحلة الآن"
              : "Book This Excursion"}
        </h3>
        <button
          type="button"
          onClick={handleShare}
          className="btn-outline !px-2.5 !py-1 !text-xs"
        >
          <Share2 className="h-3.5 w-3.5" />
          {copiedShare ? (isAr ? "تم النسخ" : "Copied") : isAr ? "مشاركة" : "Share"}
        </button>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isAr ? "الاسم الكامل *" : "Full Name *"}
          </label>
          <input
            required
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            className="input-hotel"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isAr ? "رقم الهاتف / واتساب *" : "Phone / WhatsApp *"}
          </label>
          <input
            required
            dir="ltr"
            value={guestPhone}
            onChange={(e) => setGuestPhone(e.target.value)}
            placeholder="+20 1..."
            className="input-hotel"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isAr ? "التاريخ *" : "Date *"}
          </label>
          <input
            type="date"
            required
            value={serviceDate}
            onChange={(e) => setServiceDate(e.target.value)}
            className="input-hotel"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isAr ? "عدد الأفراد" : "Guests"}
          </label>
          <select
            value={guestsCount}
            onChange={(e) => setGuestsCount(Number(e.target.value))}
            className="input-hotel"
          >
            {Array.from({ length: tour?.maxGuests ?? 15 }, (_, i) => i + 1).map(
              (n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              )
            )}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">
            {isAr ? "مرجع حجز الفندق (اختياري)" : "Room Booking Ref (Opt.)"}
          </label>
          <input
            dir="ltr"
            value={linkedRef}
            onChange={(e) => setLinkedRef(e.target.value)}
            placeholder="KHA-2026-..."
            className="input-hotel"
          />
        </div>
      </div>

      {mode === "transfer" && (
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isAr ? "نقطة الانطلاق *" : "Pickup Location *"}
            </label>
            <input
              required
              value={pickupLocation}
              onChange={(e) => setPickupLocation(e.target.value)}
              className="input-hotel"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isAr ? "الوجهة *" : "Destination *"}
            </label>
            <input
              required
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              className="input-hotel"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">
              {isAr ? "نوع السيارة" : "Vehicle Type"}
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="input-hotel"
            >
              <option value="Private Sedan / A/C Car">
                {isAr ? "سيدان مكيفة (حتى 3 أفراد)" : "Private Sedan (up to 3)"}
              </option>
              <option value="Family Minivan / HiAce">
                {isAr ? "فان عائلي مكيف (حتى 10 أفراد)" : "Family Van (up to 10)"}
              </option>
            </select>
          </div>
        </div>
      )}

      {tour && tour.privatePrice && (
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-navy-900 cursor-pointer">
          <input
            type="checkbox"
            checked={isPrivate}
            onChange={(e) => setIsPrivate(e.target.checked)}
          />
          {isAr
            ? `رحلة خاصة مستقلة (${tour.privatePrice} ${tour.currency})`
            : `Book as Private Tour (${tour.privatePrice} ${tour.currency})`}
        </label>
      )}

      <div>
        <label className="mb-1 block text-xs font-semibold">
          {isAr ? "ملاحظات / رقم الرحلة الجوية" : "Notes / Flight or Train Number"}
        </label>
        <textarea
          rows={2}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="input-hotel"
        />
      </div>

      {liveEstimate !== null && tour && (
        <div className="rounded-xl bg-sand-50 px-4 py-2.5 flex items-center justify-between text-sm">
          <span className="text-slate-600">
            {isAr ? "التكلفة التقديرية:" : "Estimated Price:"}
          </span>
          <strong className="text-navy-900">
            {liveEstimate} {tour.currency}
          </strong>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-gold w-full"
      >
        <MessageCircle className="h-4 w-4" />
        {submitting
          ? isAr
            ? "جاري التسجيل..."
            : "Submitting..."
          : isAr
            ? "تأكيد الطلب والمتابعة عبر واتساب"
            : "Submit Request & Continue to WhatsApp"}
      </button>
    </form>
  );
}
