"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AirVent,
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { QuickBookingBar } from "@/components/hotel/QuickBookingBar";
import { OFFICIAL_BOOKING_COM_URL } from "@/config/hotel";
import type { TranslationBundle } from "@/features/localization/dictionary";
import { getUiCopy } from "@/features/localization/ui-copy";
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
  const heroCopy = getUiCopy(locale).heroExtra;

  useEffect(() => {
    const vid = videoRef.current;
    if (vid && vid.readyState >= 2) {
      setVideoReady(true);
    }
  }, []);

  const trustItems = [
    heroCopy.badgeDirectRate,
    heroCopy.badgeDowntown,
    heroCopy.badgeReception,
    heroCopy.badgeWifiAc,
  ];

  return (
    <div className="relative bg-sand-50">
      {/* Compact, Balanced Full-Bleed Animated Video Hero */}
      <section
        data-testid="video-hero-section"
        className="relative h-[65vh] md:h-[75vh] min-h-[460px] max-h-[680px] flex flex-col justify-center overflow-hidden bg-navy-950 text-white"
      >
        <img
          src="/images/uploads/reception/1795735577521-54e799de.jpeg"
          alt={profile.name}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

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
          className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
            videoReady ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/45 to-black/30"
        />

        <div className="container-hotel relative z-10 flex flex-col items-center justify-center text-center pb-8 sm:pb-12 pt-4">
          <div className="mx-auto max-w-4xl space-y-3 sm:space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-300/60 bg-black/45 px-4 py-1 text-[11px] sm:text-xs font-bold uppercase tracking-[0.14em] text-gold-300 backdrop-blur-sm">
              <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
              {eyebrow}
            </span>

            <h1 className="font-serif text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold leading-[1.2] tracking-tight text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.65)]">
              {title}
            </h1>

            <p className="mx-auto max-w-3xl text-xs sm:text-base lg:text-lg leading-relaxed text-sand-100/95 drop-shadow">
              {subtitle}
            </p>

            {/* Prominent Dual-Channel Booking CTAs */}
            <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/booking"
                data-testid="hero-oversized-book-cta"
                className="hero-cta-glow inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-[#C59B27] px-8 py-4 text-lg md:text-xl font-extrabold text-[#0F2942] shadow-2xl transition-transform duration-200 hover:scale-[1.03] hover:bg-gold-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-300"
              >
                <span>{t.hero.ctaPrimary}</span>
                <CtaIcon className="h-5 w-5 shrink-0" />
              </Link>

              <Link
                href="/#rooms"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-white/15 border border-white/35 px-6 py-4 text-base md:text-lg font-bold text-white backdrop-blur-md shadow-xl transition hover:bg-white/25 hover:border-gold-300"
              >
                <span>{isAr ? "اكتشف الغرف والأجنحة" : t.hero.ctaSecondary}</span>
              </Link>

              <Link
                href="/#location"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-navy-900/80 border border-gold-400/40 px-5 py-4 text-base font-bold text-gold-300 backdrop-blur-md shadow-xl transition hover:bg-navy-900 hover:border-gold-300"
              >
                <MapPin className="h-4 w-4 text-gold-400 shrink-0" />
                <span>{isAr ? "استكشف موقعنا" : (locale === "en" ? "Explore Location" : t.nav.location)}</span>
              </Link>

              <a
                href={OFFICIAL_BOOKING_COM_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-booking-com-cta"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-[#003580] border border-white/25 px-5 py-4 text-sm md:text-base font-bold text-white shadow-xl transition hover:bg-[#00265e]"
              >
                <ExternalLink className="h-4 w-4 shrink-0" />
                <span>{heroCopy.bookingComCta}</span>
              </a>

              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="hero-whatsapp-cta"
                className="hidden sm:inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600/95 border border-white/20 px-5 py-4 text-sm md:text-base font-bold text-white shadow-xl backdrop-blur-sm transition hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>{heroCopy.whatsappDirectCta}</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-4 sm:gap-x-6 gap-y-2 pt-3 text-xs sm:text-sm font-semibold text-sand-100">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 border border-gold-400/30 text-gold-200 backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>{isAr ? "موقع مميز بوسط أسوان" : "Prime Downtown Aswan Location"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 border border-gold-400/30 text-gold-200 backdrop-blur-sm">
                <Clock className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>{isAr ? "استقبال 24 ساعة" : "24/7 Reception Care"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 border border-gold-400/30 text-gold-200 backdrop-blur-sm">
                <AirVent className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>{isAr ? "غرف مكيفة" : "Air-Conditioned Rooms"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 border border-gold-400/30 text-gold-200 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>{isAr ? "حمامات خاصة" : "En-Suite Private Bathrooms"}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 border border-gold-400/30 text-gold-200 backdrop-blur-sm">
                <Wifi className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                <span>{isAr ? "واي فاي مجاني" : "Free Fast Wi-Fi"}</span>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Sleek Floating Luxury Glassmorphic Quick-Booking Widget Anchored cleanly below Hero */}
      <div className="container-hotel relative z-20 -mt-10 md:-mt-16 pb-8">
        <div className="mx-auto max-w-6xl">
          <QuickBookingBar rooms={rooms} locale={locale} />
        </div>
      </div>

      <div className="nubian-frieze opacity-95" aria-hidden="true" />
    </div>
  );
}
