"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Globe, Menu, Phone, X } from "lucide-react";
import { LOCALE_LABELS } from "@/config/hotel";
import type { TranslationBundle } from "@/features/localization/dictionary";
import {
  SUPPORTED_LOCALES,
  type HotelProfileSettings,
  type Locale,
} from "@/types/hotel";

export function SiteHeader({
  locale,
  t,
  profile,
}: {
  locale: Locale;
  t: TranslationBundle;
  profile: HotelProfileSettings;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  const isAdminRoute = pathname?.startsWith("/admin");

  const stayPolicyLabel =
    locale === "ar"
      ? "نظام التسكين"
      : locale === "it"
        ? "Regole Soggiorno"
        : locale === "es"
          ? "Normas de Estancia"
          : "Stay Policies";

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/#about", label: t.nav.about },
    { href: "/rooms", label: t.nav.rooms },
    { href: "/#stay-policies", label: stayPolicyLabel },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/#location", label: t.nav.location },
    { href: "/contact", label: t.nav.contact },
  ];

  async function handleLocaleChange(nextLocale: Locale) {
    if (nextLocale === locale) return;
    setSwitching(true);
    try {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  if (isAdminRoute) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-gold-300/60 bg-white/95 backdrop-blur-md shadow-sm">
      {profile.promotionActive && profile.promotionBanner?.[locale] && (
        <div className="bg-navy-900 px-4 py-1.5 text-center text-xs font-medium text-gold-200">
          {profile.promotionBanner[locale]}
        </div>
      )}

      <div className="container-hotel flex min-h-[4.5rem] items-center justify-between gap-2 sm:gap-4 py-2">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
          <img
            src="/images/logo.png"
            alt="KEYLANY HOTEL ASWAN Logo"
            data-testid="site-header-logo"
            className="h-12 sm:h-14 w-auto object-contain rounded-lg shrink-0"
          />
          <div className="leading-tight min-w-0">
            <span className="block truncate font-serif text-xs sm:text-base font-bold tracking-wide text-navy-900">
              KEYLANY HOTEL ASWAN
            </span>
            {locale === "ar" && (
              <span className="block truncate text-[10px] sm:text-[11px] font-semibold text-terracotta-500">
                فندق الكيلاني – أسوان
              </span>
            )}
          </div>
        </Link>

        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-4 2xl:gap-5"
        >
          {navLinks.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : !item.href.startsWith("/#") && pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`whitespace-nowrap text-xs 2xl:text-sm font-semibold transition-colors ${
                  active
                    ? "text-gold-600"
                    : "text-navy-900/80 hover:text-navy-900"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* International 4-Language Selector (AR, EN, IT, ES) */}
          <div className="hidden sm:flex items-center gap-1 rounded-xl border border-sand-200 bg-sand-50 px-2.5 py-1.5">
            <Globe className="h-3.5 w-3.5 text-gold-600" aria-hidden="true" />
            <label htmlFor="header-lang" className="sr-only">
              Language
            </label>
            <select
              id="header-lang"
              data-testid="language-selector"
              value={locale}
              disabled={switching}
              onChange={(e) => handleLocaleChange(e.target.value as Locale)}
              className="bg-transparent text-xs font-bold text-navy-900 focus:outline-none cursor-pointer"
            >
              {SUPPORTED_LOCALES.map((code) => (
                <option key={code} value={code}>
                  {LOCALE_LABELS[code].flag} {LOCALE_LABELS[code].shortLabel} · {LOCALE_LABELS[code].nativeName}
                </option>
              ))}
            </select>
          </div>

          <a
            href={`tel:${profile.phone.replace(/\s+/g, "")}`}
            className="hidden 2xl:inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-sand-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-sand-50"
          >
            <Phone className="h-3.5 w-3.5 text-gold-600" />
            <span dir="ltr">{profile.phone}</span>
          </a>

          <Link
            href="/booking"
            data-testid="navbar-book-now"
            className="btn-gold whitespace-nowrap !px-4 sm:!px-6 !py-2.5 !text-xs sm:!text-sm !font-extrabold shadow-md hover:scale-105"
          >
            {t.nav.bookNow}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="xl:hidden inline-flex items-center justify-center rounded-xl border border-sand-200 p-2 text-navy-900 hover:bg-sand-50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <div className="nubian-frieze" aria-hidden="true" />
      {mobileOpen && (
        <div className="xl:hidden animate-modal-enter border-t border-sand-200 bg-white px-4 py-4 shadow-lg">
          <div className="mb-4 flex flex-wrap gap-1.5">
            {SUPPORTED_LOCALES.map((code) => (
              <button
                key={code}
                type="button"
                disabled={switching}
                onClick={() => handleLocaleChange(code)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold border transition ${
                  locale === code
                    ? "border-navy-900 bg-navy-900 text-white"
                    : "border-sand-200 bg-sand-50 text-navy-900 hover:border-gold-400"
                }`}
              >
                {LOCALE_LABELS[code].flag} {LOCALE_LABELS[code].nativeName}
              </button>
            ))}
          </div>
          <nav className="grid gap-1">
            {[...navLinks, { href: "/faq", label: t.nav.faq }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-navy-900 hover:bg-sand-50"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
