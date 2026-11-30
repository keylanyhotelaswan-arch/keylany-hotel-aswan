import React from "react";
import Link from "next/link";
import { Clock, ExternalLink, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import {
  OFFICIAL_HOTEL_MAPS_URL,
  OFFICIAL_LANDLINE,
  OFFICIAL_SOCIAL_LINKS,
} from "@/config/hotel";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import type { TranslationBundle } from "@/features/localization/dictionary";
import { getHomeCopy } from "@/features/localization/home-copy";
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
  const homeCopy = getHomeCopy(locale);
  const locCopy = getLocationPortalCopy(locale);
  const landline = profile.landline || OFFICIAL_LANDLINE;
  const mapsUrl = profile.mapsUrl || OFFICIAL_HOTEL_MAPS_URL;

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
              <Link href="/#services" className="hover:text-gold-300 transition">
                {t.nav.services}
              </Link>
            </li>
            <li>
              <Link href="/tours" className="hover:text-gold-300 transition">
                {t.nav.tours}
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-gold-300 transition">
                {t.nav.gallery}
              </Link>
            </li>
            <li>
              <Link href="/#stay-policies" className="hover:text-gold-300 transition">
                {homeCopy.stayPolicyLabel}
              </Link>
            </li>
            <li>
              <Link href="/#social" className="hover:text-gold-300 transition">
                {homeCopy.anchors.social}
              </Link>
            </li>
            <li>
              <Link href="/#location" className="hover:text-gold-300 transition">
                {t.nav.location}
              </Link>
            </li>
            <li>
              <Link href="/explore" className="hover:text-gold-300 transition">
                {locCopy.allCategories}
              </Link>
            </li>
            <li>
              <Link href="/tours" className="hover:text-gold-300 transition">
                {t.tours.title}
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-gold-300 transition">
                {t.nav.faq}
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
          <ul className="space-y-2.5 text-sm text-sand-200/90">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" />
              <span>{address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <span className="text-xs text-sand-300/80 me-1.5">
                  {homeCopy.mobileLabel}:
                </span>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  dir="ltr"
                  className="hover:text-gold-300 font-semibold"
                >
                  {profile.phone}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <span className="text-xs text-sand-300/80 me-1.5">
                  {homeCopy.landlineLabel}:
                </span>
                <a
                  href={`tel:${landline}`}
                  dir="ltr"
                  data-testid="footer-landline"
                  className="hover:text-gold-300 font-semibold"
                >
                  {landline}
                </a>
              </div>
            </li>
            <li className="flex items-center gap-2.5">
              <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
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
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="footer-google-maps-cta"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#C59B27] px-3.5 py-2.5 text-xs font-extrabold text-[#0F2942] shadow-md transition hover:bg-gold-400"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" />
                <span>{locCopy.mapsSpotlightCtaAr}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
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

          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <a
              href={profile.facebookUrl || OFFICIAL_SOCIAL_LINKS.facebook}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gold-400/30 bg-navy-800 px-2.5 py-1 text-gold-300 hover:bg-navy-700"
            >
              Facebook
            </a>
            <a
              href={profile.instagramUrl || OFFICIAL_SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gold-400/30 bg-navy-800 px-2.5 py-1 text-gold-300 hover:bg-navy-700"
            >
              Instagram
            </a>
            <a
              href={profile.tiktokUrl || OFFICIAL_SOCIAL_LINKS.tiktok}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg border border-gold-400/30 bg-navy-800 px-2.5 py-1 text-gold-300 hover:bg-navy-700"
            >
              TikTok
            </a>
            <a
              href={profile.bookingComUrl || OFFICIAL_SOCIAL_LINKS.bookingCom}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-lg bg-[#003580] px-2.5 py-1 font-bold text-white hover:bg-[#00265e]"
            >
              <ExternalLink className="h-3 w-3" />
              Booking.com
            </a>
          </div>

          <div className="mt-5">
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
