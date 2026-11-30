"use client";

import React from "react";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
import { OFFICIAL_HOTEL_MAPS_URL } from "@/config/hotel";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { getUiCopy } from "@/features/localization/ui-copy";
import type { HotelProfileSettings, Locale } from "@/types/hotel";

export function FloatingContactActions({
  locale,
  profile,
}: {
  locale: Locale;
  profile: HotelProfileSettings;
}) {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  const ui = getUiCopy(locale).floating;
  const locCopy = getLocationPortalCopy(locale);
  const waHref = `${profile.whatsappUrl}?text=${encodeURIComponent(ui.waGreeting)}`;
  const mapsHref = profile.mapsUrl || OFFICIAL_HOTEL_MAPS_URL;

  return (
    <div
      data-testid="floating-contact-actions"
      className="fixed bottom-[4.5rem] end-3 z-30 flex flex-col gap-2 md:bottom-6 md:end-6 md:flex-row shadow-2xl"
    >
      <a
        href={mapsHref}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="floating-google-maps-shortcut"
        aria-label={locCopy.mapsSpotlightCtaAr}
        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-gold-500 bg-[#C59B27] px-3.5 py-2.5 text-xs font-extrabold text-[#0F2942] shadow-elevated transition-transform duration-150 hover:scale-[1.03] hover:bg-gold-400"
      >
        <MapPin className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">{locCopy.mapsShortcutLabel}</span>
      </a>
      <a
        href={`tel:${profile.phone.replace(/\s+/g, "")}`}
        aria-label={ui.callLabel}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400 bg-navy-900 px-4 py-2.5 text-xs font-bold text-white shadow-elevated transition hover:bg-navy-800"
      >
        <Phone className="h-4 w-4 text-gold-400" />
        <span className="hidden sm:inline" dir="ltr">
          {profile.phone}
        </span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ui.waLabel}
        className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-elevated transition hover:bg-emerald-500"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{ui.waLabel}</span>
      </a>
    </div>
  );
}
