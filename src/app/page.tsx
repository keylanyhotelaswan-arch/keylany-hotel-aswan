import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  BedDouble,
  Clock,
  Compass,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { AccommodationSuiteSection } from "@/components/hotel/AccommodationSuiteSection";
import { GuestReviewsSection } from "@/components/hotel/GuestReviewsSection";
import { SectionHeading } from "@/components/ui/primitives";
import { VERIFIED_FACILITY_KEYS } from "@/config/hotel";
import {
  getPublishedSiteContent,
  getSiteContentVersionById,
} from "@/features/admin/cms-service";
import { getHotelProfile } from "@/features/admin/content-service";
import { getSeoOverride, listGuestReviews } from "@/features/admin/seo-service";
import {
  formatMoney,
  pickLocalized,
} from "@/features/localization/dictionary";
import {
  getServerLocale,
  getTranslations,
} from "@/features/localization/server";
import { listRooms } from "@/features/rooms/service";
import { formatRoomCapacityLabel } from "@/features/rooms/capacity-display";
import { listTours } from "@/features/tours/service";
import { getCurrentStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, seo] = await Promise.all([
    getServerLocale(),
    getSeoOverride("/").catch(() => null),
  ]);
  const title =
    (seo && pickLocalized(seo.title, locale)) ||
    (locale === "ar"
      ? "فندق الكيلاني أسوان | إقامة مريحة في قلب وسط البلد"
      : "Keylany Hotel Aswan | Hotel in Aswan Downtown, Egypt");
  const description =
    (seo && pickLocalized(seo.description, locale)) ||
    (locale === "ar"
      ? "فندق الكيلاني أسوان يقدم غرفاً مريحة وخدمات مميزة في وسط مدينة أسوان بالقرب من النيل ومعبد فيلة وأهم المعالم السياحية مع حجز مباشر وأفضل الأسعار."
      : "Keylany Hotel Aswan offers comfortable rooms and quality hospitality in the heart of Aswan Downtown near the Nile, Philae Temple, and key attractions.");
  const kwRaw = seo ? pickLocalized(seo.keywords, locale) : "";
  return {
    title,
    description,
    keywords: kwRaw ? kwRaw.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    robots: seo && !seo.robotsIndex ? { index: false, follow: false } : undefined,
    alternates: { canonical: seo?.canonicalUrl || "/" },
  };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<{ previewVersion?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const [locale, profile, rooms, tours, publishedCms, reviews, staff] =
    await Promise.all([
      getServerLocale(),
      getHotelProfile(),
      listRooms(true),
      listTours(true),
      getPublishedSiteContent(),
      listGuestReviews(true).catch(() => []),
      params?.previewVersion ? getCurrentStaff() : Promise.resolve(null),
    ]);

  let cms = publishedCms;
  let isPreview = false;
  if (params?.previewVersion && staff) {
    const previewVer = await getSiteContentVersionById(params.previewVersion);
    if (previewVer) {
      cms = previewVer.content;
      isPreview = true;
    }
  }

  const t = getTranslations(locale);
  const address = locale === "ar" ? profile.addressAr : profile.addressEn;
  const featuredTours = tours.slice(0, 6);

  return (
    <div>
      {isPreview && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-xs font-semibold text-amber-900">
          Visual CMS Draft Preview Mode — Only visible to signed-in staff before publishing.
        </div>
      )}
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div className="container-hotel grid gap-10 py-16 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-navy-800/80 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-gold-300">
              {pickLocalized(cms.heroEyebrow, locale, t.hero.eyebrow)}
            </span>
            <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {pickLocalized(cms.heroTitle, locale, t.hero.title)}
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-sand-200/90 sm:text-lg">
              {pickLocalized(cms.heroSubtitle, locale, t.hero.subtitle)}
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link href="/booking" className="btn-gold !px-6 !py-3">
                {t.hero.ctaPrimary}
              </Link>
              <Link
                href="/rooms"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                {t.hero.ctaSecondary}
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-6 text-xs text-sand-200 sm:grid-cols-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-400 shrink-0" />
                <span>
                  {t.common.checkIn}: <strong dir="ltr">{profile.checkIn}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-400 shrink-0" />
                <span>
                  {t.common.checkOut}: <strong dir="ltr">{profile.checkOut}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                <MessageCircle className="h-4 w-4 text-gold-400 shrink-0" />
                <a
                  href={profile.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-semibold text-gold-300 hover:underline"
                >
                  {profile.phone}
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-gold-400/30 bg-navy-800 shadow-elevated">
              <img
                src={cms.heroImageUrl || "/images/hotel/hero-placeholder.svg"}
                alt={profile.name}
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="border-t border-white/10 bg-navy-950/75 px-4 py-2.5 text-xs text-sand-200">
                {t.hero.placeholderNotice}
              </div>
            </div>
          </div>
        </div>
        <div className="nubian-frieze opacity-90" aria-hidden="true" />
      </section>

      {/* Featured Rooms */}
      <section className="section-padding bg-sand-50">
        <div className="container-hotel space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow={t.nav.rooms}
              title={t.home.featuredRoomsTitle}
              subtitle={t.home.featuredRoomsSubtitle}
            />
            <Link href="/rooms" className="btn-outline shrink-0">
              {t.home.viewAllRooms}
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {rooms.map((room) => {
              const name = pickLocalized(room.names, locale);
              const shortDesc = pickLocalized(room.shortDescriptions, locale);
              const beds = pickLocalized(room.bedConfigs, locale);
              const img = room.images[0];
              return (
                <article
                  key={room.id}
                  className="card-hotel flex flex-col overflow-hidden hover:shadow-elevated"
                >
                  <div className="relative aspect-[16/10] bg-sand-100">
                    <img
                      src={img?.imageUrl || "/images/rooms/room-placeholder.svg"}
                      alt={name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-2xl font-semibold text-navy-900">
                      {name}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600">{shortDesc}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-sand-200 pt-4 text-xs text-slate-700 gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-gold-600 shrink-0" />
                        {formatRoomCapacityLabel(room, locale, t)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="h-4 w-4 text-gold-600 shrink-0" />
                        {beds}
                      </span>
                    </div>
                    <div className="mt-5 flex gap-2.5">
                      <Link
                        href={`/rooms/${room.slug}`}
                        className="btn-outline flex-1 !py-2 !text-xs text-center"
                      >
                        {t.rooms.viewDetails}
                      </Link>
                      <Link
                        href={`/booking?room=${room.id}`}
                        className="btn-primary flex-1 !py-2 !text-xs text-center"
                      >
                        {t.nav.bookNow}
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Unit Distribution (25 Units / 69 Guests) & Smart Room Allocator */}
      <AccommodationSuiteSection
        locale={locale}
        whatsappNumber={profile.whatsappNumber}
      />

      {/* Verified Facilities */}
      <section className="section-padding bg-sand-100">
        <div className="container-hotel space-y-10">
          <SectionHeading
            align="center"
            eyebrow={t.nav.services}
            title={t.home.facilitiesTitle}
            subtitle={t.home.facilitiesSubtitle}
          />

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VERIFIED_FACILITY_KEYS.map((key) => {
              const item = t.facilities[key];
              return (
                <div key={key} className="card-hotel p-6 space-y-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400">
                    {key === "free_wifi" ? (
                      <Wifi className="h-5 w-5" />
                    ) : key === "central_location" ? (
                      <MapPin className="h-5 w-5" />
                    ) : (
                      <Sparkles className="h-5 w-5" />
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-navy-900">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Booking Process Clarity */}
      <section className="section-padding bg-white">
        <div className="container-hotel space-y-8">
          <SectionHeading
            align="center"
            eyebrow={t.booking.processNoticeTitle}
            title={t.home.workflowTitle}
            subtitle={t.home.workflowSubtitle}
          />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
            {t.booking.processSteps.map((step) => (
              <div
                key={step}
                className="flex flex-col items-center justify-center rounded-2xl border border-sand-200 bg-sand-50 p-4 text-center"
              >
                <ShieldCheck className="mb-2 h-5 w-5 text-gold-600" />
                <span className="text-xs font-semibold text-navy-900">
                  {step}
                </span>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Link href="/booking" className="btn-gold">
              {t.hero.ctaPrimary}
            </Link>
          </div>
        </div>
      </section>

      {/* Tours Highlight */}
      <section className="section-padding bg-navy-900 text-white">
        <div className="container-hotel space-y-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">
                {t.nav.tours}
              </p>
              <h2 className="font-serif text-3xl font-semibold sm:text-4xl">
                {t.home.toursHighlightTitle}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-sand-200/85 sm:text-base">
                {t.home.toursHighlightSubtitle}
              </p>
            </div>
            <Link href="/tours" className="btn-gold shrink-0">
              <Compass className="h-4 w-4" />
              {t.home.exploreTours}
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featuredTours.map((tour) => (
              <div
                key={tour.id}
                className="rounded-2xl border border-white/10 bg-navy-800/70 p-5 flex flex-col justify-between"
              >
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-300">
                    {tour.category === "sightseeing"
                      ? t.tours.sightseeingTitle
                      : t.tours.transfersTitle}
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-semibold text-white">
                    {pickLocalized(tour.titles, locale)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-sand-200/80">
                    {pickLocalized(tour.descriptions, locale)}
                  </p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                  <span className="text-base font-bold text-gold-300">
                    {formatMoney(tour.price, tour.currency, locale)}{" "}
                    <span className="text-xs font-normal text-sand-200">
                      / {pickLocalized(tour.pricingUnit, locale)}
                    </span>
                  </span>
                  <Link
                    href={`/tours/${tour.slug}`}
                    className="text-xs font-semibold text-white hover:text-gold-300"
                  >
                    {locale === "ar" ? "عرض التفاصيل والحجز" : "Details & Book"} →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Location Preview */}
      {reviews.length > 0 && <GuestReviewsSection reviews={reviews} locale={locale} />}

      <section className="section-padding bg-sand-50">
        <div className="container-hotel grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-4 lg:col-span-7">
            <SectionHeading
              eyebrow={t.nav.location}
              title={t.home.locationTitle}
              subtitle={address}
            />
            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={profile.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <MapPin className="h-4 w-4" />
                {t.home.openMaps}
              </a>
              <Link href="/location" className="btn-outline">
                {t.nav.location}
              </Link>
            </div>
          </div>
          <div className="card-hotel p-6 space-y-3 lg:col-span-5">
            <h3 className="font-serif text-xl font-semibold text-navy-900">
              {profile.name}
            </h3>
            <p className="text-sm text-slate-600">{profile.addressEn}</p>
            <p className="text-sm font-medium text-navy-900" dir="rtl">
              {profile.addressAr}
            </p>
            <div className="border-t border-sand-200 pt-3 text-sm">
              <span className="text-slate-500">{t.common.phone}: </span>
              <a
                href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                dir="ltr"
                className="font-semibold text-navy-900"
              >
                {profile.phone}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
