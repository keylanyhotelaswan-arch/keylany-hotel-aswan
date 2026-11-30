"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Check, ChevronDown, Globe, Instagram, Menu, Phone, X } from "lucide-react";
import { LOCALE_LABELS, OFFICIAL_SOCIAL_LINKS } from "@/config/hotel";
import type { TranslationBundle } from "@/features/localization/dictionary";
import { getHomeCopy } from "@/features/localization/home-copy";
import {
  SUPPORTED_LOCALES,
  type HotelProfileSettings,
  type Locale,
} from "@/types/hotel";

function FacebookMiniIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function TikTokMiniIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.18 8.18 0 0 0 4.76 1.52V6.88a4.84 4.84 0 0 1-1-.19z" />
    </svg>
  );
}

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
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [switching, setSwitching] = useState(false);
  const langMenuRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const router = useRouter();

  const isAdminRoute = pathname?.startsWith("/admin");

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const homeCopy = getHomeCopy(locale);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/#about", label: t.nav.about },
    { href: "/rooms", label: t.nav.rooms },
    { href: "/#services", label: t.nav.services },
    { href: "/tours", label: t.nav.tours },
    { href: "/#location", label: t.nav.location },
    { href: "/gallery", label: t.nav.gallery },
    { href: "/contact", label: t.nav.contact },
  ];

  async function handleLocaleChange(nextLocale: Locale) {
    setLangMenuOpen(false);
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

  const activeLocaleMeta = LOCALE_LABELS[locale];

  return (
    <header className="sticky top-0 z-40 border-b border-gold-300/60 bg-white/95 backdrop-blur-md shadow-sm">
      {profile.promotionActive && profile.promotionBanner?.[locale] && (
        <div className="bg-navy-900 px-4 py-1.5 text-center text-xs font-medium text-gold-200">
          {profile.promotionBanner[locale]}
        </div>
      )}

      <div className="container-hotel flex min-h-[4.5rem] items-center justify-between gap-2 sm:gap-3 py-2">
        <Link href="/" className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink">
          <img
            src="/images/logo.png"
            alt="KEYLANY HOTEL ASWAN Logo"
            data-testid="site-header-logo"
            className="h-11 sm:h-13 w-auto object-contain rounded-lg shrink-0"
          />
          <div className="leading-tight min-w-0">
            <span className="block truncate font-serif text-xs sm:text-sm xl:text-base font-bold tracking-wide text-navy-900">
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
          className="hidden xl:flex items-center gap-3.5 2xl:gap-5"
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

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Official Social Quick Icons */}
          <div className="hidden lg:flex items-center gap-1 border-e border-sand-200 pe-2">
            <a
              href={OFFICIAL_SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook Official"
              className="rounded-lg p-1.5 text-navy-800/80 transition hover:bg-sand-100 hover:text-[#1877F2]"
            >
              <FacebookMiniIcon />
            </a>
            <a
              href={OFFICIAL_SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram Official"
              className="rounded-lg p-1.5 text-navy-800/80 transition hover:bg-sand-100 hover:text-rose-600"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={OFFICIAL_SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok Official"
              className="rounded-lg p-1.5 text-navy-800/80 transition hover:bg-sand-100 hover:text-navy-900"
            >
              <TikTokMiniIcon />
            </a>
          </div>

          {/* 9-Language International Popover Selector */}
          <div ref={langMenuRef} className="relative hidden sm:block">
            <button
              type="button"
              data-testid="language-selector"
              disabled={switching}
              aria-expanded={langMenuOpen}
              onClick={() => setLangMenuOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sand-200 bg-sand-50 px-2.5 py-1.5 text-xs font-bold text-navy-900 transition hover:border-gold-400 hover:bg-gold-50"
            >
              <Globe className="h-3.5 w-3.5 text-gold-600 shrink-0" />
              <span>
                {activeLocaleMeta.flag} {activeLocaleMeta.shortLabel}
              </span>
              <ChevronDown className="h-3 w-3 text-slate-500" />
            </button>

            {langMenuOpen && (
              <div
                data-testid="language-dropdown-menu"
                className="animate-modal-enter absolute end-0 top-full mt-2 w-72 rounded-2xl border border-gold-300/60 bg-white p-2.5 shadow-2xl z-50"
              >
                <div className="mb-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  9 Global Languages
                </div>
                <div className="grid grid-cols-1 gap-1">
                  {SUPPORTED_LOCALES.map((code) => {
                    const meta = LOCALE_LABELS[code];
                    const selected = code === locale;
                    return (
                      <button
                        key={code}
                        type="button"
                        data-testid={`lang-option-${code}`}
                        onClick={() => handleLocaleChange(code)}
                        className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                          selected
                            ? "bg-navy-900 text-white"
                            : "text-navy-900 hover:bg-sand-50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{meta.flag}</span>
                          <span>{meta.nativeName}</span>
                          <span
                            className={`text-[10px] uppercase ${
                              selected ? "text-gold-300" : "text-slate-400"
                            }`}
                          >
                            {meta.shortLabel}
                          </span>
                        </span>
                        {selected && <Check className="h-3.5 w-3.5 text-gold-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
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
            className="btn-gold whitespace-nowrap !px-3.5 sm:!px-5 !py-2.5 !text-xs sm:!text-sm !font-extrabold shadow-md hover:scale-105"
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
          <div className="mb-3 grid grid-cols-3 gap-1.5">
            {SUPPORTED_LOCALES.map((code) => (
              <button
                key={code}
                type="button"
                data-testid={`mobile-lang-${code}`}
                disabled={switching}
                onClick={() => handleLocaleChange(code)}
                className={`rounded-lg px-2 py-1.5 text-[11px] font-bold border transition truncate ${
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
            {[...navLinks, { href: "/#social", label: homeCopy.anchors.social }, { href: "/faq", label: t.nav.faq }].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-semibold text-navy-900 hover:bg-sand-50"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-3 pt-3 border-t border-sand-200 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <a
                href={OFFICIAL_SOCIAL_LINKS.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-sand-50 px-2.5 py-1.5 font-semibold text-[#1877F2]"
              >
                Facebook
              </a>
              <a
                href={OFFICIAL_SOCIAL_LINKS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-sand-50 px-2.5 py-1.5 font-semibold text-rose-600"
              >
                Instagram
              </a>
              <a
                href={OFFICIAL_SOCIAL_LINKS.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-sand-50 px-2.5 py-1.5 font-semibold text-navy-900"
              >
                TikTok
              </a>
            </div>
            <Link
              href="/booking"
              onClick={() => setMobileOpen(false)}
              className="btn-gold !px-4 !py-2 !text-xs font-extrabold"
            >
              {t.nav.bookNow}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
