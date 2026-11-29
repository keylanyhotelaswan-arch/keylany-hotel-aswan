"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowLeft, Clock, MapPin, MessageCircle, ShieldCheck } from "lucide-react";
import { QuickBookingBar } from "@/components/hotel/QuickBookingBar";
import type { TranslationBundle } from "@/features/localization/dictionary";
import type { HotelProfileSettings, Locale, RoomType } from "@/types/hotel";

export function VideoHeroSection({
  locale,
  t,
  profile,
  rooms,
  eyebrow,
  title,
  subtitle,
}: {
  locale: Locale;
  t: TranslationBundle;
  profile: HotelProfileSettings;
  rooms: RoomType[];
  eyebrow: string;
  title: string;
  subtitle: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const isAr = locale === "ar";
  const CtaIcon = isAr ? ArrowLeft : ArrowRight;

  useEffect(() => {
    const vid = videoRef.current;
    if (vid && vid.readyState >= 2) {
      setVideoReady(true);
    }
  }, []);

  const ctaLabel =
    locale === "ar"
      ? "احجز الآن"
      : locale === "it"
        ? "Prenota Ora"
        : locale === "es"
          ? "Reservar Ahora"
          : "Book Now";

  const secondaryLabel =
    locale === "ar"
      ? "استكشف الغرف والأجنحة"
      : locale === "it"
        ? "Scopri Camere e Suite"
        : locale === "es"
          ? "Explorar Habitaciones"
          : "Explore Rooms & Suites";

  const trustItems =
    locale === "ar"
      ? [
          "أفضل سعر حجز مباشر",
          "الشارع الجديد – أمام صيدلية المناهري",
          "تأكيد فوري عبر الاستقبال 24 ساعة",
          "واي فاي مجاني وتكييف",
        ]
      : locale === "it"
        ? [
            "Migliore Tariffa Diretta",
            "Al-Share' Al-Jadeed · Centro Assuan",
            "Reception 24 Ore su 24",
            "Wi-Fi Gratuito e Aria Condizionata",
          ]
        : locale === "es"
          ? [
              "Mejor Tarifa Directa",
              "Al-Share' Al-Jadeed · Centro Asuán",
              "Recepción 24 Horas",
              "Wi-Fi Gratis y Aire Acondicionado",
            ]
          : [
              "Best Direct Rate",
              "Al-Share' Al-Jadeed · Downtown Aswan",
              "24-Hour Reception Confirmation",
              "Free Wi-Fi & Air Conditioning",
            ];

  return (
    <section className="relative min-h-[90vh] flex flex-col justify-between overflow-hidden bg-navy-950 text-white">
      {/* Fallback Reception Photography Poster (under video) */}
      <img
        src="/images/uploads/reception/1795735577521-54e799de.jpeg"
        alt={profile.name}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />

      {/* Full-Bleed Auto-Playing Muted Looping HTML5 Hotel Video */}
      <video
        ref={videoRef}
        src="/videos/hero-hotel.mp4"
        poster="/images/uploads/reception/1795735577521-54e799de.jpeg"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        onLoadedData={() => setVideoReady(true)}
        onCanPlay={() => setVideoReady(true)}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Balanced Dark Gradient Overlay Strictly Over Hero Video */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/40 to-black/30"
      />

      {/* Centerpiece Hero Copy + Oversized CTA + Glassmorphic Booking Bar */}
      <div className="container-hotel relative z-10 flex flex-1 flex-col justify-center gap-7 py-10 sm:py-14 lg:py-16">
        <div className="mx-auto max-w-4xl text-center space-y-5">
          <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/60 bg-black/40 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-gold-300 backdrop-blur-sm">
            <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
            {eyebrow}
          </span>

          <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
            {title}
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-sand-100/95 drop-shadow sm:text-lg">
            {subtitle}
          </p>

          {/* Oversized High-Contrast Gold CTA + Streamlined Secondary Links */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
            <Link
              href="/booking"
              data-testid="hero-oversized-book-cta"
              className="hero-cta-glow inline-flex w-full sm:w-auto items-center justify-center gap-3 rounded-2xl bg-[#C59B27] px-10 py-5 text-xl md:text-2xl font-extrabold text-[#0F2942] shadow-2xl transition-all duration-300 hover:scale-105 hover:bg-gold-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300"
            >
              <span>{ctaLabel}</span>
              <CtaIcon className="h-6 w-6 shrink-0" />
            </Link>

            <a
              href="#rooms"
              className="inline-flex w-full sm:w-auto items-center justify-center rounded-2xl border-2 border-white/40 bg-black/35 px-7 py-4 text-base font-bold text-white backdrop-blur-md transition hover:border-gold-300 hover:bg-black/55"
            >
              {secondaryLabel}
            </a>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-xs text-sand-100">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gold-400 shrink-0" />
              {t.common.checkIn}: <strong dir="ltr">{profile.checkIn}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gold-400 shrink-0" />
              {t.common.checkOut}: <strong dir="ltr">{profile.checkOut}</strong>
            </span>
            <a
              href={profile.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold text-gold-300 hover:underline"
            >
              <MessageCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              <span dir="ltr">{profile.phone}</span>
            </a>
          </div>
        </div>

        {/* Trust Badges + Glassmorphic Quick-Booking Widget */}
        <div className="mx-auto w-full max-w-6xl space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
            {trustItems.map((badge) => (
              <span
                key={badge}
                className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/40 bg-black/45 px-3.5 py-1.5 font-semibold text-gold-200 backdrop-blur-sm"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                {badge}
              </span>
            ))}
          </div>
          <QuickBookingBar rooms={rooms} locale={locale} />
        </div>
      </div>

      <div className="nubian-frieze relative z-10 opacity-95" aria-hidden="true" />
    </section>
  );
}
