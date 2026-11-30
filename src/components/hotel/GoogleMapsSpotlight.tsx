import React from "react";
import { ExternalLink, MapPin, Navigation } from "lucide-react";
import { OFFICIAL_HOTEL_COORDS, OFFICIAL_HOTEL_MAPS_URL } from "@/config/hotel";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import type { HotelProfileSettings, Locale } from "@/types/hotel";

function GoogleMapsPinSvg({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
      />
      <path
        fill="#FBBC04"
        d="M12 2c-1.8 0-3.44.68-4.68 1.8l4.68 5.2 4.68-5.2A6.97 6.97 0 0 0 12 2z"
      />
      <path
        fill="#34A853"
        d="M5 9c0 2.13.95 4.46 2.18 6.48L12 9 7.32 3.8A6.97 6.97 0 0 0 5 9z"
      />
      <path
        fill="#4285F4"
        d="M19 9a6.97 6.97 0 0 0-2.32-5.2L12 9l4.82 6.48C18.05 13.46 19 11.13 19 9z"
      />
      <circle cx="12" cy="9" r="2.7" fill="#FFFFFF" />
    </svg>
  );
}

export function GoogleMapsSpotlight({
  locale,
  profile,
  compact = false,
  showMapEmbed = false,
}: {
  locale: Locale;
  profile: HotelProfileSettings;
  compact?: boolean;
  showMapEmbed?: boolean;
}) {
  const copy = getLocationPortalCopy(locale);
  const mapsUrl = profile.mapsUrl || OFFICIAL_HOTEL_MAPS_URL;
  const lat = profile.latitude ?? OFFICIAL_HOTEL_COORDS.lat;
  const lng = profile.longitude ?? OFFICIAL_HOTEL_COORDS.lng;
  const address = locale === "ar" ? profile.addressAr : profile.addressEn;
  const embedSrc = `https://www.google.com/maps?q=Keylany+Hotel+Aswan,+${lat},${lng}&z=16&output=embed`;

  if (compact) {
    return (
      <div
        data-testid="google-maps-spotlight-compact"
        className="rounded-2xl border-2 border-gold-400/80 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-800 p-5 text-white shadow-elevated space-y-3"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gold-300">
          <GoogleMapsPinSvg className="h-5 w-5 shrink-0" />
          <span>{copy.mapsSpotlightHeading}</span>
        </div>

        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="google-maps-official-cta-compact"
          className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#C59B27] px-5 py-3.5 text-center text-sm sm:text-base font-extrabold text-[#0F2942] shadow-lg transition-transform duration-200 hover:scale-[1.02] hover:bg-gold-400"
        >
          <GoogleMapsPinSvg className="h-5 w-5 shrink-0" />
          <span>{copy.mapsSpotlightCtaAr}</span>
          <ExternalLink className="h-4 w-4 shrink-0" />
        </a>

        <p className="flex items-start gap-2 text-xs leading-relaxed text-sand-100/90">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
          <span>{address}</span>
        </p>
      </div>
    );
  }

  return (
    <div
      data-testid="google-maps-spotlight"
      className="overflow-hidden rounded-3xl border-2 border-gold-400/80 bg-gradient-to-br from-navy-900 via-navy-900 to-navy-800 text-white shadow-[0_24px_60px_-15px_rgba(15,41,66,0.35)]"
    >
      <div className={`grid gap-0 ${showMapEmbed ? "lg:grid-cols-12" : ""}`}>
        <div
          className={`p-6 sm:p-9 flex flex-col justify-center space-y-5 ${
            showMapEmbed ? "lg:col-span-7" : ""
          }`}
        >
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gold-400/50 bg-navy-800/90 px-4 py-1.5 text-xs font-extrabold text-gold-300">
            <GoogleMapsPinSvg className="h-4 w-4 shrink-0" />
            <span>{copy.mapsSpotlightHeading}</span>
          </div>

          <div className="space-y-3">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="google-maps-official-cta"
              className="hero-cta-glow flex w-full items-center justify-center gap-3 rounded-2xl bg-[#C59B27] px-6 py-4 sm:py-5 text-center text-base sm:text-xl font-extrabold text-[#0F2942] shadow-2xl transition-transform duration-200 hover:scale-[1.02] hover:bg-gold-400"
            >
              <GoogleMapsPinSvg className="h-7 w-7 shrink-0" />
              <span className="flex flex-col leading-tight">
                <span>{copy.mapsSpotlightCtaAr}</span>
                <span className="text-[11px] sm:text-xs font-bold tracking-wider opacity-85 mt-0.5">
                  {copy.mapsSpotlightCtaSub}
                </span>
              </span>
              <ExternalLink className="h-5 w-5 shrink-0" />
            </a>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-gold-300/50 bg-white/10 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Navigation className="h-4 w-4 text-gold-300 shrink-0" />
                <span>{copy.mapsDirectionsBtn}</span>
              </a>
              <span
                dir="ltr"
                className="rounded-xl border border-white/15 bg-black/25 px-3 py-2 text-xs font-mono text-gold-200"
              >
                24.0888° N, 32.8998° E
              </span>
            </div>
          </div>

          <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-sm text-sand-100 space-y-1.5">
            <div className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
              <div>
                <p className="font-semibold text-white">{profile.name}</p>
                <p className="text-xs sm:text-sm text-sand-200/95">{profile.addressAr}</p>
                <p className="text-xs text-sand-300/85 mt-0.5" dir="ltr">
                  {profile.addressEn}
                </p>
              </div>
            </div>
          </div>
        </div>

        {showMapEmbed && (
          <div className="relative min-h-[280px] lg:min-h-[340px] lg:col-span-5 border-t lg:border-t-0 lg:border-s border-gold-400/40 bg-navy-950">
            <iframe
              title="Keylany Hotel Aswan on Google Maps"
              src={embedSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full w-full min-h-[280px] lg:min-h-[340px] border-0"
            />
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-3 end-3 inline-flex items-center gap-1.5 rounded-xl bg-navy-900/95 border border-gold-400/70 px-3 py-1.5 text-xs font-bold text-gold-300 shadow-lg hover:bg-navy-800"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Google Maps</span>
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
