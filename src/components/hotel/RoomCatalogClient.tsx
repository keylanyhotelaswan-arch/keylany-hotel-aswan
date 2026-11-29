"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { BedDouble, Calendar, Check, ExternalLink, MessageCircle, ShieldCheck, Users } from "lucide-react";
import { NationalitySelector } from "@/components/hotel/NationalitySelector";
import { useNationality } from "@/components/layout/NationalityContext";
import { AuthenticHotelImage, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { Badge } from "@/components/ui/primitives";
import { OFFICIAL_BOOKING_COM_URL } from "@/config/hotel";
import { BOOKING_RULES_I18N } from "@/features/booking/rules-i18n";
import { buildRoomInquiryWhatsAppUrl } from "@/features/booking/whatsapp";
import {
  formatMoney,
  pickLocalized,
  type TranslationBundle,
} from "@/features/localization/dictionary";
import { getUiCopy } from "@/features/localization/ui-copy";
import { calculateStayPrice, isLargeBedRoom } from "@/features/pricing/calculator";
import { getLargeBedUiText } from "@/features/pricing/large-bed-copy";
import { formatRoomCapacityLabel } from "@/features/rooms/capacity-display";
import type { Locale, PricingSeason, RoomType } from "@/types/hotel";

function getDefaultCheckDates(): { arrival: string; departure: string } {
  const now = new Date();
  const arr = new Date(now.getTime() + 86_400_000);
  const dep = new Date(now.getTime() + 2 * 86_400_000);
  return {
    arrival: arr.toISOString().slice(0, 10),
    departure: dep.toISOString().slice(0, 10),
  };
}

export function RoomCatalogClient({
  rooms,
  seasons,
  locale,
  t,
}: {
  rooms: RoomType[];
  seasons: PricingSeason[];
  locale: Locale;
  t: TranslationBundle;
}) {
  const { nationality } = useNationality();
  const defaults = useMemo(() => getDefaultCheckDates(), []);
  const [arrivalDate, setArrivalDate] = useState(defaults.arrival);
  const [departureDate, setDepartureDate] = useState(defaults.departure);

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-gold-300/60 bg-white p-4 shadow-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sand-200 pb-3">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Calendar className="h-4 w-4 text-gold-600 shrink-0" />
            <span>{t.rooms.availabilityNote}</span>
          </div>
          <NationalitySelector t={t} compact />
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:w-2/3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              {t.booking.arrivalDate}
            </label>
            <input
              type="date"
              value={arrivalDate}
              onChange={(e) => setArrivalDate(e.target.value)}
              className="input-hotel"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-navy-900">
              {t.booking.departureDate}
            </label>
            <input
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="input-hotel"
            />
          </div>
        </div>
      </div>

      {rooms.length === 0 ? (
        <div className="card-hotel p-12 text-center text-slate-600">
          {t.rooms.noRooms}
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room, idx) => {
            const primaryImg = room.images[0];
            const name = pickLocalized(room.names, locale);
            const shortDesc = pickLocalized(room.shortDescriptions, locale);
            const bedConfig = pickLocalized(room.bedConfigs, locale);
            const roomCta = getUiCopy(locale).roomCta;
            const waRoomHref = buildRoomInquiryWhatsAppUrl({
              roomName: name,
              locale,
              priceEgp: room.defaultPriceEgp,
              priceUsd: room.defaultPriceUsd,
              arrivalDate,
              departureDate,
            });

            let rateDisplay: {
              unit: string;
              seasonLabel: string;
              totalText?: string;
            } | null = null;
            let rateError: string | null = null;

            if (nationality) {
              try {
                const calc = calculateStayPrice({
                  room,
                  seasons,
                  nationality,
                  arrivalDate,
                  departureDate,
                  roomsCount: 1,
                });
                rateDisplay = {
                  unit: formatMoney(calc.averageNightlyRate, calc.currency, locale),
                  seasonLabel:
                    calc.nightlyRates[0]?.seasonName || "Standard Rate",
                  totalText: `${calc.nights} ${t.booking.nightsLabel}: ${formatMoney(
                    calc.estimatedTotal,
                    calc.currency,
                    locale
                  )}`,
                };
              } catch (err) {
                rateError =
                  err instanceof Error ? err.message : t.booking.invalidDates;
              }
            }

            return (
              <ScrollReveal key={room.id} delayMs={Math.min(idx * 65, 320)}>
                <article className="card-hotel group h-full flex flex-col overflow-hidden hover:-translate-y-1 hover:border-gold-400 hover:shadow-elevated">
                  <div className="relative aspect-[16/10] w-full bg-sand-100 overflow-hidden">
                    <AuthenticHotelImage
                      src={primaryImg?.imageUrl || "/images/rooms/room-placeholder.svg"}
                      alt={pickLocalized(primaryImg?.alt, locale, name)}
                      width={800}
                      height={500}
                      zoomOnHover
                    />
                    <div className="absolute top-2.5 start-2.5 inline-flex items-center gap-1 rounded-full bg-navy-900/90 px-2.5 py-1 text-[10px] font-bold text-gold-300 shadow-sm backdrop-blur-sm">
                      <ShieldCheck className="h-3 w-3" />
                      {roomCta.bestDirectRate}
                    </div>
                    {primaryImg?.isPlaceholder && (
                      <span className="absolute bottom-2.5 start-2.5 rounded-full bg-navy-900/80 px-2.5 py-1 text-[11px] font-medium text-gold-200 backdrop-blur">
                        {t.common.replaceablePlaceholder}
                      </span>
                    )}
                  </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-serif text-2xl font-semibold text-navy-900">
                      {name}
                    </h3>
                    {room.sizeSqm && (
                      <Badge variant="sand">
                        {room.sizeSqm} {t.rooms.sqm}
                      </Badge>
                    )}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {shortDesc}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 border-y border-sand-200 py-3 text-xs text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-4 w-4 text-gold-600 shrink-0" />
                      <span>{formatRoomCapacityLabel(room, locale, t)}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BedDouble className="h-4 w-4 text-gold-600" />
                      <span>{bedConfig}</span>
                    </div>
                    {room.physicalInventory === 1 && (
                      <div className="col-span-2 text-[11px] font-semibold text-gold-700">
                        {(BOOKING_RULES_I18N[locale] ?? BOOKING_RULES_I18N.en)
                          .exclusiveSingleUnitTag}
                      </div>
                    )}
                  </div>

                  <ul className="mt-4 flex flex-wrap gap-1.5">
                    {room.facilities.slice(0, 4).map((fkey) => (
                      <li
                        key={fkey}
                        className="inline-flex items-center gap-1 rounded-lg bg-sand-50 px-2 py-1 text-[11px] font-medium text-navy-800"
                      >
                        <Check className="h-3 w-3 text-gold-600" />
                        {t.facilities[fkey]?.title || fkey}
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-5 space-y-3">
                    {/* Transparent Dual-Currency Price Strip */}
                    <div className="rounded-xl border border-gold-200 bg-gold-50/70 px-3.5 py-2 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-navy-900">
                          {roomCta.directRatePerNight}
                        </span>
                        <div className="flex items-center gap-1.5 font-bold text-navy-900" dir="ltr">
                          <span>{formatMoney(room.defaultPriceEgp, "EGP", locale)}</span>
                          <span className="text-slate-400">|</span>
                          <span className="text-gold-700">
                            {formatMoney(room.defaultPriceUsd, "USD", locale)}
                          </span>
                        </div>
                      </div>
                      {isLargeBedRoom(room) && (
                        <div className="text-[11px] font-semibold text-gold-800 border-t border-gold-200/70 pt-1">
                          {getLargeBedUiText(locale).dualRateCardHint}
                        </div>
                      )}
                    </div>

                    {!nationality ? (
                      <div className="rounded-xl border border-dashed border-gold-300 bg-sand-50 px-3.5 py-2 text-center text-[11px] font-semibold text-gold-700">
                        {t.nationality.selectToReveal}
                      </div>
                    ) : rateError ? (
                      <div className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        {rateError}
                      </div>
                    ) : (
                      rateDisplay && (
                        <div className="rounded-xl bg-sand-50 px-4 py-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              className="text-lg font-bold text-navy-900"
                              data-testid={`room-price-${room.slug}`}
                            >
                              {rateDisplay.unit}
                            </span>
                            <span className="text-xs text-slate-500">
                              {t.rooms.perNight}
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between text-[11px] text-slate-600">
                            <span>{rateDisplay.seasonLabel}</span>
                            <span className="font-medium text-navy-800">
                              {rateDisplay.totalText}
                            </span>
                          </div>
                        </div>
                      )
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href={`/rooms/${room.slug}`}
                        className="btn-outline !px-3 !py-2 !text-xs text-center"
                      >
                        {t.rooms.viewDetails}
                      </Link>
                      <Link
                        href={`/booking?room=${room.id}&arrival=${arrivalDate}&departure=${departureDate}`}
                        className="btn-primary !px-3 !py-2 !text-xs text-center"
                      >
                        {t.rooms.requestBooking}
                      </Link>
                      <a
                        href={waRoomHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{roomCta.bookViaWhatsApp}</span>
                      </a>
                      <a
                        href={OFFICIAL_BOOKING_COM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#003580] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#00265e]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{roomCta.bookOnBookingCom}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
              </ScrollReveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
