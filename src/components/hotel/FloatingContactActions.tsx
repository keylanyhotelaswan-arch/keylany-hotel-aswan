"use client";

import React from "react";
import { MessageCircle, Phone } from "lucide-react";
import { usePathname } from "next/navigation";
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

  const waMessage =
    locale === "ar"
      ? "مرحباً فندق الكيلاني أسوان، أرغب في الاستفسار عن حجز إقامة."
      : locale === "it"
        ? "Salve Keylany Hotel Aswan, vorrei informazioni per prenotare un soggiorno."
        : locale === "es"
          ? "Hola Keylany Hotel Aswan, me gustaría consultar disponibilidad para una estancia."
          : "Hello Keylany Hotel Aswan, I would like to inquire about booking a stay.";

  const waHref = `${profile.whatsappUrl}?text=${encodeURIComponent(waMessage)}`;
  const waLabel = locale === "ar" ? "واتساب الاستقبال" : "WhatsApp";

  return (
    <div
      data-testid="floating-contact-actions"
      className="fixed bottom-[4.5rem] end-3 z-40 flex flex-col gap-2 md:bottom-5 md:end-5 md:flex-row"
    >
      <a
        href={`tel:${profile.phone.replace(/\s+/g, "")}`}
        aria-label={locale === "ar" ? "اتصال مباشر بالاستقبال" : "Call Reception"}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-gold-400 bg-navy-900 px-4 py-2.5 text-xs font-bold text-white shadow-elevated transition hover:bg-navy-800"
      >
        <Phone className="h-4 w-4 text-gold-400" />
        <span className="hidden sm:inline" dir="ltr">
          01124809095
        </span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp Reception"
        className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-elevated transition hover:bg-emerald-500"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{waLabel}</span>
      </a>
    </div>
  );
}
