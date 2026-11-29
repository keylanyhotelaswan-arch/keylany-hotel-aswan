"use client";

import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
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
  const waHref = `${profile.whatsappUrl}?text=${encodeURIComponent(ui.waGreeting)}`;

  return (
    <div
      data-testid="floating-contact-actions"
      className="fixed bottom-[4.5rem] end-3 z-40 flex flex-col gap-2 md:bottom-5 md:end-5 md:flex-row"
    >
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
