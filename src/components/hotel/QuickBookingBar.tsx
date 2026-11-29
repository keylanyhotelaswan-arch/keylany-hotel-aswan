"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays, MessageCircle, Search, ShieldCheck, Users } from "lucide-react";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import type { Locale, RoomType } from "@/types/hotel";

function defaultDates() {
  const now = new Date();
  const arr = new Date(now.getTime() + 86_400_000).toISOString().slice(0, 10);
  const dep = new Date(now.getTime() + 3 * 86_400_000).toISOString().slice(0, 10);
  return { arr, dep };
}

const BAR_TEXT: Record<
  Locale,
  {
    header: string;
    checkIn: string;
    checkOut: string;
    roomType: string;
    guests: string;
    max: string;
    cta: string;
    mobileCta: string;
    waLabel: string;
  }
> = {
  ar: {
    header: "تحقق من التوافر والسعر المباشر فوراً",
    checkIn: "تاريخ الوصول",
    checkOut: "تاريخ المغادرة",
    roomType: "نوع الغرفة",
    guests: "الأفراد",
    max: "حتى",
    cta: "احجز الآن",
    mobileCta: "احجز الآن",
    waLabel: "واتساب",
  },
  en: {
    header: "Instant Direct Rate & Availability Check",
    checkIn: "Check-in",
    checkOut: "Check-out",
    roomType: "Room Type",
    guests: "Guests",
    max: "Max",
    cta: "Check Availability",
    mobileCta: "Book Now",
    waLabel: "WhatsApp",
  },
  it: {
    header: "Verifica Disponibilità e Tariffa Diretta",
    checkIn: "Check-in",
    checkOut: "Check-out",
    roomType: "Tipologia Camera",
    guests: "Ospiti",
    max: "Max",
    cta: "Verifica Ora",
    mobileCta: "Prenota Ora",
    waLabel: "WhatsApp",
  },
  es: {
    header: "Consulta Disponibilidad y Tarifa Directa",
    checkIn: "Llegada",
    checkOut: "Salida",
    roomType: "Habitación",
    guests: "Huéspedes",
    max: "Máx",
    cta: "Consultar",
    mobileCta: "Reservar Ahora",
    waLabel: "WhatsApp",
  },
};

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
  const [guests, setGuests] = useState(2);

  const selectedRoom = rooms.find((r) => r.id === roomId) ?? rooms[0];
  const maxGuests = selectedRoom?.maxOccupancy ?? 7;
  const clampedGuests = Math.min(Math.max(1, guests), maxGuests);
  const l = BAR_TEXT[locale] ?? BAR_TEXT.en;

  const bookingHref = `/booking?room=${encodeURIComponent(
    selectedRoom?.id || ""
  )}&arrival=${encodeURIComponent(arrival)}&departure=${encodeURIComponent(
    departure
  )}&adults=${clampedGuests}`;

  const roomName = selectedRoom ? pickLocalized(selectedRoom.names, locale) : "Keylany Hotel Aswan";
  const waMsg =
    locale === "ar"
      ? `مرحباً فندق الكيلاني أسوان، أرغب في الاستفسار عن التوافر والحجز المباشر:\n- الغرفة: ${roomName}\n- الوصول: ${arrival}\n- المغادرة: ${departure}\n- عدد الضيوف: ${clampedGuests}`
      : locale === "it"
        ? `Salve Keylany Hotel Aswan, vorrei verificare la disponibilità:\n- Camera: ${roomName}\n- Check-in: ${arrival}\n- Check-out: ${departure}\n- Ospiti: ${clampedGuests}`
        : locale === "es"
          ? `Hola Keylany Hotel Aswan, quiero consultar disponibilidad:\n- Habitación: ${roomName}\n- Llegada: ${arrival}\n- Salida: ${departure}\n- Huéspedes: ${clampedGuests}`
          : `Hello Keylany Hotel Aswan, I would like to check direct availability:\n- Room: ${roomName}\n- Check-in: ${arrival}\n- Check-out: ${departure}\n- Guests: ${clampedGuests}`;

  const waHref = buildWhatsAppUrl(waMsg);

  return (
    <>
      <div
        data-testid="hero-quick-booking-bar"
        className="rounded-2xl border border-gold-300/75 bg-white/95 p-4 sm:p-5 text-charcoal-900 shadow-2xl backdrop-blur-md"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-sand-200 pb-2.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-navy-900">
            <ShieldCheck className="h-4 w-4 text-gold-600" />
            <span>{l.header}</span>
          </div>
          {selectedRoom && (
            <div className="flex items-center gap-2 font-bold text-navy-900" dir="ltr">
              <span className="rounded-md bg-gold-50 px-2.5 py-0.5 text-[11px] text-gold-700 border border-gold-200">
                {formatMoney(selectedRoom.defaultPriceEgp, "EGP", locale)}
              </span>
              <span className="text-slate-400">/</span>
              <span className="rounded-md bg-navy-900/5 px-2.5 py-0.5 text-[11px] text-navy-900 border border-navy-900/15">
                {formatMoney(selectedRoom.defaultPriceUsd, "USD", locale)}
              </span>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end">
          <div className="min-w-0 lg:col-span-3">
            <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-navy-900">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.checkIn}
            </label>
            <input
              type="date"
              value={arrival}
              onChange={(e) => setArrival(e.target.value)}
              className="input-hotel min-w-0 !py-2 !text-xs"
            />
          </div>

          <div className="min-w-0 lg:col-span-3">
            <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-navy-900">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.checkOut}
            </label>
            <input
              type="date"
              value={departure}
              onChange={(e) => setDeparture(e.target.value)}
              className="input-hotel min-w-0 !py-2 !text-xs"
            />
          </div>

          <div className="min-w-0 lg:col-span-3">
            <label className="mb-1 block text-[11px] font-bold text-navy-900">
              {l.roomType}
            </label>
            <select
              value={selectedRoom?.id || ""}
              onChange={(e) => {
                const next = rooms.find((r) => r.id === e.target.value);
                setRoomId(e.target.value);
                if (next && guests > next.maxOccupancy) {
                  setGuests(next.maxOccupancy);
                }
              }}
              className="input-hotel min-w-0 max-w-full truncate !py-2 !text-xs"
            >
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {pickLocalized(r.names, locale)} ({l.max} {r.maxOccupancy})
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 lg:col-span-1">
            <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-navy-900">
              <Users className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              {l.guests}
            </label>
            <select
              value={clampedGuests}
              onChange={(e) => setGuests(Number(e.target.value))}
              className="input-hotel min-w-0 !py-2 !text-xs"
            >
              {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="min-w-0 lg:col-span-2 flex gap-2">
            <Link
              href={bookingHref}
              className="btn-gold w-full !py-2.5 !px-3 !text-xs font-extrabold shadow-md hover:scale-[1.02]"
            >
              <Search className="h-3.5 w-3.5 shrink-0" />
              {l.cta}
            </Link>
          </div>
        </div>
      </div>

      {/* Prominent Full-Width Sticky Mobile Bottom CTA Bar */}
      <div
        data-testid="mobile-sticky-booking-bar"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2 border-t border-gold-400/60 bg-navy-900/95 px-3 py-2.5 text-white shadow-elevated backdrop-blur-md md:hidden"
      >
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs font-bold text-gold-300">{roomName}</div>
          {selectedRoom && (
            <div className="text-[11px] text-sand-100" dir="ltr">
              {formatMoney(selectedRoom.defaultPriceEgp, "EGP", locale)} ·{" "}
              {formatMoney(selectedRoom.defaultPriceUsd, "USD", locale)}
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
