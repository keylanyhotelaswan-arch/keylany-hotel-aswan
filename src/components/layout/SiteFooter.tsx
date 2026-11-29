import React from "react";
import Link from "next/link";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import type { TranslationBundle } from "@/features/localization/dictionary";
import type { HotelProfileSettings, Locale } from "@/types/hotel";

export function SiteFooter({
  locale,
  t,
  profile,
}: {
  locale: Locale;
  t: TranslationBundle;
  profile: HotelProfileSettings;
}) {
  const address = locale === "ar" ? profile.addressAr : profile.addressEn;

  return (
    <footer className="border-t border-gold-500/40 bg-navy-900 text-sand-100">
      <div className="nubian-frieze opacity-85" aria-hidden="true" />
      <div className="container-hotel grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.png"
              alt="KEYLANY HOTEL ASWAN Logo"
              data-testid="site-footer-logo"
              className="h-12 w-12 rounded-xl bg-white/95 p-1 object-contain shadow-sm shrink-0"
            />
            <div>
              <div className="font-serif text-base font-bold tracking-wide text-gold-300">
                KEYLANY HOTEL ASWAN
              </div>
              <div className="text-xs font-medium text-sand-200">
                {profile.arabicName}
              </div>
            </div>
          </div>
          <p className="text-sm leading-relaxed text-sand-200/85">
            {t.footer.tagline}
          </p>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-300">
            {t.footer.quickLinks}
          </h3>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li>
              <Link href="/" className="hover:text-gold-300 transition">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link href="/#about" className="hover:text-gold-300 transition">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link href="/rooms" className="hover:text-gold-300 transition">
                {t.nav.rooms}
              </Link>
            </li>
            <li>
              <Link href="/allocation" className="hover:text-gold-300 transition">
                {t.nav.allocation}
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-gold-300 transition">
                {t.nav.gallery}
              </Link>
            </li>
            <li>
              <Link href="/#stay-policies" className="hover:text-gold-300 transition">
                {locale === "ar"
                  ? "نظام التسكين"
                  : locale === "it"
                    ? "Regole Soggiorno"
                    : locale === "es"
                      ? "Normas de Estancia"
                      : "Stay Policies"}
              </Link>
            </li>
            <li>
              <Link href="/#location" className="hover:text-gold-300 transition">
                {t.nav.location}
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-gold-300 transition">
                {t.nav.faq}
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-gold-300 transition">
                {t.nav.contact}
              </Link>
            </li>
            <li>
              <Link href="/booking" className="text-gold-300 font-semibold hover:text-gold-200 transition">
                {t.nav.bookNow}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-300">
            {t.footer.contactTitle}
          </h3>
          <ul className="space-y-3 text-sm text-sand-200/90">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              <a
                href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                dir="ltr"
                className="hover:text-gold-300"
              >
                {profile.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 shrink-0 text-gold-400" />
              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold-300"
              >
                {t.common.whatsapp}: <span dir="ltr">{profile.phone}</span>
              </a>
            </li>
            <li>
              <a
                href={profile.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-300 underline underline-offset-4 hover:text-gold-200"
              >
                {t.home.openMaps}
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-300">
            {t.footer.policiesTitle}
          </h3>
          <ul className="space-y-2.5 text-sm text-sand-200/90">
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gold-400" />
              <span>
                {t.common.checkIn}: <strong dir="ltr">{profile.checkIn}</strong>
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-gold-400" />
              <span>
                {t.common.checkOut}: <strong dir="ltr">{profile.checkOut}</strong>
              </span>
            </li>
          </ul>
          {(profile.facebookUrl || profile.instagramUrl) && (
            <div className="mt-4 flex gap-3 text-xs">
              {profile.facebookUrl && (
                <a
                  href={profile.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-300 hover:underline"
                >
                  Facebook
                </a>
              )}
              {profile.instagramUrl && (
                <a
                  href={profile.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold-300 hover:underline"
                >
                  Instagram
                </a>
              )}
            </div>
          )}
          <div className="mt-6">
            <Link
              href="/admin"
              className="text-xs text-sand-300/70 hover:text-gold-300 transition"
            >
              {t.nav.admin}
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-navy-800/80 py-4 text-center text-xs text-sand-300/75">
        {t.footer.copyright}
      </div>
    </footer>
  );
}
