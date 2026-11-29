"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  CalendarDays,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { OFFICIAL_BOOKING_COM_URL } from "@/config/hotel";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import { getUiCopy } from "@/features/localization/ui-copy";
import {
  addDaysIso,
  computeStayNightsCount,
  getLargeBedUiText,
  getTodayIso,
  resolveLargeBedDisplayPrices,
} from "@/features/pricing/large-bed-copy";
import type { Locale, RoomType } from "@/types/hotel";

function defaultDates() {
  const today = getTodayIso();
  return {
    today,
    arr: addDaysIso(today, 1),
    dep: addDaysIso(today, 3),
  };
}

export function QuickBookingBar({
  rooms,
  locale,
}: {
  rooms: RoomType[];
  locale: Locale;
}) {
  const defaults = useMemo(() => defaultDates(), []);
  const [arrival, setArrival] = useState(defaults.arr);
  const [departure, setDeparture] = useState(defaults.dep);
  const [roomId, setRoomId] = useState(rooms[0]?.id || "");
  const [guests, setGuests] = useState(() =>
    rooms[0]?.allowCoupleSharedBed ? 1 : 2
  );

  const selectedRoom = rooms.find((r) => r.id === roomId) ?? rooms[0];
  const doubleRoom =
    rooms.find((r) => r.id === "room_double" || r.slug === "double-room") ?? null;
  const maxGuests = selectedRoom?.maxOccupancy ?? 7;
  const clampedGuests = Math.min(Math.max(1, guests), maxGuests);

  const l = getUiCopy(locale).quickBar;
  const lb = getLargeBedUiText(locale);
  const minDeparture = addDaysIso(arrival, 1);
  const nightsCount = computeStayNightsCount(arrival, departure);

  const liveRate = selectedRoom
    ? resolveLargeBedDisplayPrices({
        room: selectedRoom,
        doubleRoom,
        guestsCount: clampedGuests,
      })
    : null;

  const totalEgp = liveRate ? liveRate.nightlyEgp * nightsCount : 0;
  const totalUsd = liveRate ? liveRate.nightlyUsd * nightsCount : 0;

  function handleArrivalChange(nextArrival: string) {
    if (!nextArrival) return;
    setArrival(nextArrival);
    if (departure <= nextArrival) {
      setDeparture(addDaysIso(nextArrival, 1));
    }
  }

  function handleDepartureChange(nextDeparture: string) {
    if (!nextDeparture) return;
    if (nextDeparture <= arrival) {
      setDeparture(addDaysIso(arrival, 1));
    } else {
      setDeparture(nextDeparture);
    }
  }

  const bookingHref = `/booking?room=${encodeURIComponent(
    selectedRoom?.id || ""
  )}&arrival=${encodeURIComponent(arrival)}&departure=${encodeURIComponent(
    departure
  )}&adults=${clampedGuests}`;

  const roomName = selectedRoom
    ? pickLocalized(selectedRoom.names, locale)
    : "Keylany Hotel Aswan";
  const waMsg = `${l.waInquiryPrefix}:\n- ${l.roomType}: ${roomName}\n- ${l.checkIn}: ${arrival}\n- ${l.checkOut}: ${departure} (${nightsCount} ${nightsCount === 1 ? lb.nightSingle : lb.nightsPlural})\n- ${l.guests}: ${clampedGuests}${
    liveRate
      ? `\n- ${lb.totalLabel}: ${liveRate.nightlyEgp} EGP / $${liveRate.nightlyUsd} USD (${lb.perNightShort}) · ${totalEgp} EGP / $${totalUsd} USD`
      : ""
  }`;
  const waHref = buildWhatsAppUrl(waMsg);

  const appliedNote =
    liveRate?.appliedRule === "large_bed_2_guests_double_rate"
      ? lb.doubleGuestRateApplied
      : liveRate?.appliedRule === "large_bed_1_guest"
        ? lb.singleGuestRateApplied
        : null;

  return (
    <>
      <div
        data-testid="hero-quick-booking-bar"
        className="rounded-3xl border border-gold-300/80 bg-white/95 p-4 sm:p-6 text-charcoal-900 shadow-[0_24px_60px_-15px_rgba(15,41,66,0.28)] ring-1 ring-gold-400/20 backdrop-blur-xl transition-all"
      >
        {/* Top Luxury Status Strip */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2.5 border-b border-sand-200/80 pb-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 font-bold text-navy-900">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gold-100 text-gold-700">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="text-xs sm:text-sm">{l.header}</span>
            <span
              data-testid="quick-bar-nights-badge"
              className="inline-flex items-center gap-1 rounded-full border border-gold-300 bg-gold-50 px-2.5 py-0.5 text-[11px] font-extrabold text-navy-900"
            >
              <Moon className="h-3 w-3 text-gold-600" />
              <span>
                {nightsCount} {nightsCount === 1 ? lb.nightSingle : lb.nightsPlural}
              </span>
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {liveRate && (
              <div
                data-testid="quick-bar-live-price"
                className="flex flex-wrap items-center gap-1.5 font-bold text-navy-900"
                dir="ltr"
              >
                <span className="rounded-lg border border-gold-300 bg-gold-50 px-2.5 py-1 text-[11px] font-extrabold text-gold-800">
                  {formatMoney(liveRate.nightlyEgp, "EGP", locale)} {lb.perNightShort}
                </span>
                <span className="rounded-lg border border-navy-900/15 bg-navy-900/5 px-2.5 py-1 text-[11px] font-extrabold text-navy-900">
                  {lb.totalLabel}: {formatMoney(totalEgp, "EGP", locale)} ·{" "}
                  {formatMoney(totalUsd, "USD", locale)}
                </span>
              </div>
            )}
            <a
              href={OFFICIAL_BOOKING_COM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#003580] px-2.5 py-1 text-[11px] font-bold text-white transition hover:bg-[#00265e]"
            >
              {l.bookingComShort}
            </a>
          </div>
        </div>

        {/* Luxury Segmented Form Grid */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-stretch">
          <label className="group min-w-0 lg:col-span-3 flex flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/75 px-3.5 py-2.5 transition focus-within:border-gold-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-gold-300/40 hover:border-gold-300">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.checkIn}
            </span>
            <input
              type="date"
              min={defaults.today}
              value={arrival}
              data-testid="quick-bar-arrival"
              onChange={(e) => handleArrivalChange(e.target.value)}
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm font-bold text-navy-900 focus:outline-none cursor-pointer"
            />
          </label>

          <label className="group min-w-0 lg:col-span-3 flex flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/75 px-3.5 py-2.5 transition focus-within:border-gold-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-gold-300/40 hover:border-gold-300">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.checkOut}
            </span>
            <input
              type="date"
              min={minDeparture}
              value={departure}
              data-testid="quick-bar-departure"
              onChange={(e) => handleDepartureChange(e.target.value)}
              className="w-full min-w-0 bg-transparent text-xs sm:text-sm font-bold text-navy-900 focus:outline-none cursor-pointer"
            />
          </label>

          <label className="group min-w-0 lg:col-span-2 flex flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/75 px-3.5 py-2.5 transition focus-within:border-gold-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-gold-300/40 hover:border-gold-300">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <BedDouble className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.roomType}
            </span>
            <select
              value={selectedRoom?.id || ""}
              data-testid="quick-bar-room-select"
              onChange={(e) => {
                const next = rooms.find((r) => r.id === e.target.value);
                setRoomId(e.target.value);
                if (next) {
                  if (next.allowCoupleSharedBed) {
                    setGuests(1);
                  } else if (guests > next.maxOccupancy) {
                    setGuests(next.maxOccupancy);
                  }
                }
              }}
              className="w-full min-w-0 max-w-full truncate bg-transparent text-xs sm:text-sm font-bold text-navy-900 focus:outline-none cursor-pointer"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {pickLocalized(r.names, locale)} ({l.max} {r.maxOccupancy})
                </option>
              ))}
            </select>
          </label>

          <div className="min-w-0 lg:col-span-2 flex flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/75 px-3.5 py-2.5 transition hover:border-gold-300">
            <span className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-600">
              <Users className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.guests}
            </span>
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                data-testid="quick-bar-guests-dec"
                aria-label="Decrease guests"
                disabled={clampedGuests <= 1}
                onClick={() => setGuests((g) => Math.max(1, g - 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand-300 bg-white text-navy-900 shadow-sm transition hover:border-gold-500 disabled:opacity-40"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span
                data-testid="quick-bar-guests-value"
                className="text-xs sm:text-sm font-extrabold text-navy-900"
              >
                {clampedGuests}{" "}
                <span className="text-[11px] font-semibold text-slate-600">
                  {clampedGuests === 1 ? lb.guestSingle : lb.guestsPlural}
                </span>
              </span>
              <button
                type="button"
                data-testid="quick-bar-guests-inc"
                aria-label="Increase guests"
                disabled={clampedGuests >= maxGuests}
                onClick={() => setGuests((g) => Math.min(maxGuests, g + 1))}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-sand-300 bg-white text-navy-900 shadow-sm transition hover:border-gold-500 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="min-w-0 sm:col-span-2 lg:col-span-2 flex items-stretch">
            <Link
              href={bookingHref}
              data-testid="quick-bar-submit"
              className="btn-gold w-full rounded-2xl !py-3 !px-4 !text-sm font-extrabold shadow-lg hover:scale-[1.02]"
            >
              <Search className="h-4 w-4 shrink-0" />
              <span>{l.cta}</span>
            </Link>
          </div>
        </div>

        {/* Dynamic Large Bed Pricing Clarity Banner */}
        {appliedNote && (
          <div
            data-testid="quick-bar-pricing-rule-note"
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-200 bg-gold-50/70 px-3.5 py-2 text-[11px] sm:text-xs font-semibold text-navy-900"
          >
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              <span>{appliedNote}</span>
            </span>
            <span className="text-[11px] text-gold-800">{lb.dualRateCardHint}</span>
          </div>
        )}
      </div>

      {/* Prominent Full-Width Sticky Mobile Bottom CTA Bar */}
      <div
        data-testid="mobile-sticky-booking-bar"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-gold-400/60 bg-navy-900/95 px-3 py-2.5 text-white shadow-elevated backdrop-blur-md md:hidden"
      >
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-bold text-gold-300">
            {roomName} · {nightsCount}{" "}
            {nightsCount === 1 ? lb.nightSingle : lb.nightsPlural}
          </div>
          {liveRate && (
            <div className="text-[11px] text-sand-100" dir="ltr">
              {formatMoney(totalEgp, "EGP", locale)} ·{" "}
              {formatMoney(totalUsd, "USD", locale)}
            </div>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" />
            <span>{l.waLabel}</span>
          </a>
          <Link
            href={bookingHref}
            className="btn-gold !px-4 !py-2.5 !text-xs font-extrabold shadow-md"
          >
            {l.mobileCta}
          </Link>
        </div>
      </div>
    </>
  );
}
