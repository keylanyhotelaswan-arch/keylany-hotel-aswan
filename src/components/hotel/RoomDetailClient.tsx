"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  MessageCircle,
  Share2,
  Users,
  X,
} from "lucide-react";
import { NationalitySelector } from "@/components/hotel/NationalitySelector";
import { useNationality } from "@/components/layout/NationalityContext";
import { AuthenticHotelImage } from "@/components/ui/MotionPrimitives";
import { OFFICIAL_BOOKING_COM_URL } from "@/config/hotel";
import { buildRoomInquiryWhatsAppUrl } from "@/features/booking/whatsapp";
import {
  formatMoney,
  pickLocalized,
  type TranslationBundle,
} from "@/features/localization/dictionary";
import { getUiCopy } from "@/features/localization/ui-copy";
import { BOOKING_RULES_I18N } from "@/features/booking/rules-i18n";
import { isLargeBedRoom } from "@/features/pricing/calculator";
import { getLargeBedUiText } from "@/features/pricing/large-bed-copy";
import { formatRoomCapacityLabel } from "@/features/rooms/capacity-display";
import type { Locale, PricingSeason, RoomType } from "@/types/hotel";

export function RoomDetailClient({
  room,
  seasons,
  locale,
  t,
}: {
  room: RoomType;
  seasons: PricingSeason[];
  locale: Locale;
  t: TranslationBundle;
}) {
  const { nationality } = useNationality();
  const name = pickLocalized(room.names, locale);
  const desc = pickLocalized(room.descriptions, locale);
  const bedConfig = pickLocalized(room.bedConfigs, locale);
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft;

  const images =
    room.images.length > 0
      ? room.images
      : [
          {
            id: "fallback",
            roomTypeId: room.id,
            imageUrl: "/images/rooms/room-placeholder.svg",
            alt: room.names,
            isPrimary: true,
            sortOrder: 1,
            isPlaceholder: true,
          },
        ];

  const [selectedIdx, setSelectedIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const activeImage = images[selectedIdx] ?? images[0];
  const goPrev = () =>
    setSelectedIdx((i) => (i - 1 + images.length) % images.length);
  const goNext = () => setSelectedIdx((i) => (i + 1) % images.length);

  return (
    <div className="space-y-8">
      <div className="pt-1">
        <Link
          href="/rooms"
          data-testid="back-to-rooms-btn"
          className="inline-flex items-center gap-2 rounded-xl border border-gold-300/70 bg-white px-4 py-2 text-sm font-semibold text-navy-900 shadow-sm transition hover:border-gold-500 hover:bg-gold-50"
        >
          <BackIcon className="h-4 w-4 text-gold-600" />
          {t.rooms.backToRooms}
        </Link>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="group relative aspect-[16/10] overflow-hidden bg-sand-100 pharaonic-gallery-frame">
            <AuthenticHotelImage
              src={activeImage.imageUrl}
              alt={pickLocalized(activeImage.alt, locale, name)}
              priority
              zoomOnHover
            />
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous photo"
                  className="absolute start-3 top-1/2 -translate-y-1/2 rounded-full bg-navy-900/75 p-2 text-white backdrop-blur transition hover:bg-navy-900"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next photo"
                  className="absolute end-3 top-1/2 -translate-y-1/2 rounded-full bg-navy-900/75 p-2 text-white backdrop-blur transition hover:bg-navy-900"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}
            {activeImage.isPlaceholder && (
              <span className="absolute bottom-3 start-3 rounded-full bg-navy-900/80 px-3 py-1 text-xs font-medium text-gold-200">
                {t.common.replaceablePlaceholder}
              </span>
            )}
            <button
              type="button"
              onClick={() => setLightboxOpen(true)}
              aria-label="Open full-screen viewer"
              className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-full bg-navy-900/85 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-900"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              {selectedIdx + 1} / {images.length}
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`aspect-[16/10] overflow-hidden rounded-xl border-2 transition-all duration-200 ${
                    selectedIdx === idx
                      ? "border-gold-500 ring-2 ring-gold-300"
                      : "border-sand-200 opacity-80 hover:opacity-100"
                  }`}
                >
                  <AuthenticHotelImage
                    src={img.imageUrl}
                    alt={pickLocalized(img.alt, locale, name)}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6 lg:col-span-5">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-navy-900 sm:text-4xl">
              {name}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              {desc}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-2xl border border-gold-300/60 bg-white p-4 text-sm shadow-sm">
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-gold-600 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">{t.rooms.upToGuests}</div>
                <div className="font-semibold text-navy-900">
                  {formatRoomCapacityLabel(room, locale, t)}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <BedDouble className="h-5 w-5 text-gold-600 shrink-0" />
              <div>
                <div className="text-xs text-slate-500">{t.rooms.beds}</div>
                <div className="font-semibold text-navy-900">{bedConfig}</div>
              </div>
            </div>
          </div>

          {(room.allowCoupleSharedBed || room.physicalInventory === 1) && (
            <div className="flex flex-wrap gap-2">
              {room.allowCoupleSharedBed && (
                <span className="inline-flex items-center rounded-xl border border-terracotta-500/30 bg-terracotta-50 px-3 py-1.5 text-xs font-semibold text-terracotta-700">
                  {BOOKING_RULES_I18N[locale].singleRoomCoupleTag}
                </span>
              )}
              {room.physicalInventory === 1 && (
                <span className="inline-flex items-center rounded-xl border border-gold-300 bg-gold-50 px-3 py-1.5 text-xs font-semibold text-gold-700">
                  {BOOKING_RULES_I18N[locale].exclusiveSingleUnitTag}
                </span>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-gold-300/60 bg-white p-5 space-y-4 shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-3">
              <h2 className="text-sm font-semibold text-navy-900">
                {t.rooms.seasonalRatesTitle}
              </h2>
              <NationalitySelector t={t} compact />
            </div>

            {!nationality ? (
              <p className="text-xs font-medium text-gold-700">
                {t.nationality.selectToReveal}
              </p>
            ) : (
              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between rounded-xl bg-sand-50 px-3.5 py-2.5">
                  <span className="font-medium text-slate-700">
                    Standard Default Rate
                  </span>
                  <strong className="text-navy-900">
                    {formatMoney(
                      nationality === "egyptian"
                        ? room.defaultPriceEgp
                        : room.defaultPriceUsd,
                      nationality === "egyptian" ? "EGP" : "USD",
                      locale
                    )}{" "}
                    / {t.rooms.perNight}
                  </strong>
                </div>
                {isLargeBedRoom(room) && (
                  <div className="rounded-xl border border-gold-300 bg-gold-50 px-3.5 py-2 text-xs font-semibold text-navy-900">
                    {getLargeBedUiText(locale).dualRateCardHint}
                  </div>
                )}
                {seasons.map((season) => {
                  const sp = season.prices.find((p) => p.roomTypeId === room.id);
                  if (!sp) return null;
                  const amount =
                    nationality === "egyptian" ? sp.priceEgp : sp.priceUsd;
                  const currency = nationality === "egyptian" ? "EGP" : "USD";
                  return (
                    <div
                      key={season.id}
                      className="flex items-center justify-between rounded-xl border border-sand-200 px-3.5 py-2.5"
                    >
                      <div>
                        <div className="font-medium text-navy-900">
                          {pickLocalized(season.names, locale, season.name)}
                        </div>
                        <div dir="ltr" className="text-xs text-slate-500">
                          {season.startDate} → {season.endDate}
                        </div>
                      </div>
                      <strong className="text-navy-900">
                        {formatMoney(amount, currency, locale)}
                      </strong>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href={`/booking?room=${room.id}`}
                  className="btn-gold flex-1 !py-3 text-center"
                >
                  {t.rooms.requestBooking}
                </Link>
                <a
                  href={buildRoomInquiryWhatsAppUrl({
                    roomName: name,
                    locale,
                    priceEgp: room.defaultPriceEgp,
                    priceUsd: room.defaultPriceUsd,
                  })}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-500"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  {getUiCopy(locale).roomCta.bookViaWhatsApp}
                </a>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <a
                  href={OFFICIAL_BOOKING_COM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#003580] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#00265e]"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  {getUiCopy(locale).roomCta.bookOnBookingCom}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const url = typeof window !== "undefined" ? window.location.href : "";
                    if (navigator.share) {
                      void navigator.share({ title: name, url });
                    } else if (url && navigator.clipboard) {
                      void navigator.clipboard.writeText(url);
                    }
                  }}
                  aria-label={getUiCopy(locale).roomCta.shareRoom}
                  className="btn-outline !py-3 !px-4"
                >
                  <Share2 className="h-4 w-4" />
                  {getUiCopy(locale).roomCta.shareShort}
                </button>
              </div>
            </div>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold text-navy-900">
              {t.rooms.amenitiesTitle}
            </h2>
            <div className="grid grid-cols-2 gap-2">
              {room.facilities.map((fkey) => (
                <div
                  key={fkey}
                  className="flex items-center gap-2 rounded-xl border border-sand-200 px-3 py-2 text-xs font-medium text-navy-900"
                >
                  <Check className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                  <span>{t.facilities[fkey]?.title || fkey}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-sm"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="animate-modal-enter relative max-w-5xl w-full rounded-2xl bg-white p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close full-screen viewer"
              className="absolute end-4 top-4 rounded-full bg-navy-900 p-2 text-white hover:bg-navy-800"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={activeImage.imageUrl}
              alt={pickLocalized(activeImage.alt, locale, name)}
              className="max-h-[75vh] w-full rounded-xl object-contain bg-sand-100"
            />
            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>{pickLocalized(activeImage.alt, locale, name)}</span>
              <span>
                {selectedIdx + 1} / {images.length}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
