import type { Metadata } from "next";
import Link from "next/link";
import {
  BedDouble,
  Building2,
  Clock,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { AccommodationSuiteSection } from "@/components/hotel/AccommodationSuiteSection";
import { AswanToursShowcaseSection } from "@/components/hotel/AswanToursShowcaseSection";
import { FinalBookingCtaSection } from "@/components/hotel/FinalBookingCtaSection";
import { GuestReviewsSection } from "@/components/hotel/GuestReviewsSection";
import { HotelServicesSection } from "@/components/hotel/HotelServicesSection";
import { LocationPortalSection } from "@/components/hotel/LocationPortalSection";
import { SocialHubSection } from "@/components/hotel/SocialHubSection";
import { VideoHeroSection } from "@/components/hotel/VideoHeroSection";
import { WhyChooseUsSection } from "@/components/hotel/WhyChooseUsSection";
import { AuthenticHotelImage, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import {
  OFFICIAL_BOOKING_COM_URL,
  VERIFIED_FACILITY_KEYS,
} from "@/config/hotel";
import {
  getPublishedSiteContent,
  getSiteContentVersionById,
} from "@/features/admin/cms-service";
import { getHotelProfile } from "@/features/admin/content-service";
import { getSeoOverride, listGuestReviews } from "@/features/admin/seo-service";
import { listAttractions } from "@/features/attractions/service";
import { buildRoomInquiryWhatsAppUrl } from "@/features/booking/whatsapp";
import {
  formatMoney,
  pickLocalized,
} from "@/features/localization/dictionary";
import { getHomeCopy } from "@/features/localization/home-copy";
import {
  getServerLocale,
  getTranslations,
} from "@/features/localization/server";
import { getUiCopy } from "@/features/localization/ui-copy";
import { isLargeBedRoom } from "@/features/pricing/calculator";
import { getLargeBedUiText } from "@/features/pricing/large-bed-copy";
import { formatRoomCapacityLabel } from "@/features/rooms/capacity-display";
import { listRooms } from "@/features/rooms/service";
import { listTours } from "@/features/tours/service";
import { getCurrentStaff } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const [locale, seo] = await Promise.all([
    getServerLocale(),
    getSeoOverride("/").catch(() => null),
  ]);
  const homeCopy = getHomeCopy(locale);
  const title = (seo && pickLocalized(seo.title, locale)) || homeCopy.seoTitle;
  const description =
    (seo && pickLocalized(seo.description, locale)) || homeCopy.seoDesc;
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
  const [locale, profile, rooms, publishedCms, reviews, attractions, tours, staff] =
    await Promise.all([
      getServerLocale(),
      getHotelProfile(),
      listRooms(true),
      getPublishedSiteContent(),
      listGuestReviews(true).catch(() => []),
      listAttractions({ activeOnly: true }).catch(() => []),
      listTours(true).catch(() => []),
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
  const about = getHomeCopy(locale);
  const roomCta = getUiCopy(locale).roomCta;

  const attractionListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Best Attractions in Aswan Near Keylany Hotel",
    itemListElement: attractions
      .filter((a) => a.showInAttractions)
      .slice(0, 15)
      .map((a, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
          "@type": "TouristAttraction",
          name: pickLocalized(a.names, locale),
          description: pickLocalized(a.shortDescriptions, locale),
          url: `/explore/${a.slug}`,
          geo: {
            "@type": "GeoCoordinates",
            latitude: a.latitude,
            longitude: a.longitude,
          },
        },
      })),
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(attractionListJsonLd) }}
      />
      {isPreview && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-xs font-semibold text-amber-900">
          Visual CMS Draft Preview Mode — Only visible to signed-in staff before publishing.
        </div>
      )}

      {/* 1. Compact Full-Bleed Animated Video Hero + Dual-Channel CTA + Quick Booking Bar */}
      <VideoHeroSection
        locale={locale}
        t={t}
        profile={profile}
        rooms={rooms}
        eyebrow={isPreview ? (cms.heroEyebrow?.[locale] || t.hero.eyebrow) : t.hero.eyebrow}
        title={isPreview ? (cms.heroTitle?.[locale] || t.hero.title) : t.hero.title}
        subtitle={isPreview ? (cms.heroSubtitle?.[locale] || t.hero.subtitle) : t.hero.subtitle}
      />

      {/* Unified Journey Anchor Navigation Strip */}
      <nav
        aria-label="Section Quick Jump"
        className="border-b border-sand-200 bg-white py-3.5 shadow-sm"
      >
        <div className="container-hotel flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-xs sm:text-sm font-bold">
          <a
            href="#about"
            className="rounded-full border border-gold-300/70 bg-gold-50/70 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:bg-gold-100"
          >
            {about.anchors.about}
          </a>
          <a
            href="#rooms"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.rooms}
          </a>
          <a
            href="#why-choose-us"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50"
          >
            {locale === "ar" ? "لماذا تختارنا" : "Why Choose Us"}
          </a>
          <a
            href="#services"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50"
          >
            {locale === "ar" ? "الخدمات والمرافق" : "Services"}
          </a>
          <a
            href="#tours"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50"
          >
            {locale === "ar" ? "الرحلات السياحية" : "Aswan Tours"}
          </a>
          <a
            href="#location"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.location}
          </a>
          <a
            href="#stay-policies"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition-[transform,background-color] duration-150 hover:-translate-y-0.5 hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.policies}
          </a>
        </div>
      </nav>

      {/* 2. About Keylany Hotel Aswan (#about) */}
      <section id="about" className="section-padding bg-white">
        <div className="container-hotel grid gap-8 lg:gap-12 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="space-y-6 lg:col-span-7">
            <SectionHeading
              eyebrow={about.eyebrow}
              title={about.title}
              subtitle={about.body}
            />
            <div className="grid gap-4 sm:grid-cols-3 pt-2 items-stretch">
              <div className="flex h-full flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/85 p-4 sm:p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold-400">
                <div className="space-y-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                    <MapPin className="h-4 w-4 shrink-0" />
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-navy-900">
                    {about.locationLabel}
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-charcoal-700">
                  {about.locationValue}
                </p>
              </div>

              <div className="flex h-full flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/85 p-4 sm:p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold-400">
                <div className="space-y-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                    <Building2 className="h-4 w-4 shrink-0" />
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-navy-900">
                    {about.unitsLabel}
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-charcoal-700">
                  {about.unitsValue}
                </p>
              </div>

              <div className="flex h-full flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/85 p-4 sm:p-5 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold-400">
                <div className="space-y-2.5">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-gold-100 text-gold-700">
                    <Clock className="h-4 w-4 shrink-0" />
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-navy-900">
                    {about.checkTimesLabel}
                  </div>
                </div>
                <p
                  className="mt-2 text-xs font-bold text-navy-900"
                  dir="ltr"
                >
                  {profile.checkIn} / {profile.checkOut}
                </p>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal className="lg:col-span-5">
            <div className="group mx-auto w-full max-w-md lg:max-w-none aspect-[4/5] overflow-hidden rounded-2xl border border-gold-300/70 bg-sand-100 shadow-[0_18px_42px_-16px_rgba(15,41,66,0.22)] ring-1 ring-gold-400/20">
              <AuthenticHotelImage
                src="/images/uploads/reception/about-lobby-lounge.jpg"
                alt={profile.name}
                width={720}
                height={960}
                zoomOnHover
              />
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 3. Rooms & Suites Showcase (#rooms) + Smart Guest Allocator */}
      <section id="rooms" className="section-padding bg-sand-50 border-t border-sand-200">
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
            {rooms.map((room, idx) => {
              const name = pickLocalized(room.names, locale);
              const shortDesc = pickLocalized(room.shortDescriptions, locale);
              const beds = pickLocalized(room.bedConfigs, locale);
              const img = room.images[0];
              const waRoomHref = buildRoomInquiryWhatsAppUrl({
                roomName: name,
                locale,
                priceEgp: room.defaultPriceEgp,
                priceUsd: room.defaultPriceUsd,
              });
              return (
                <ScrollReveal key={room.id} delayMs={Math.min(idx * 70, 320)}>
                  <article className="card-hotel group h-full flex flex-col overflow-hidden hover:-translate-y-1 hover:border-gold-400 hover:shadow-elevated">
                    <div className="relative aspect-[16/10] bg-sand-100 overflow-hidden">
                      <AuthenticHotelImage
                        src={img?.imageUrl || "/images/rooms/room-placeholder.svg"}
                        alt={name}
                        width={800}
                        height={500}
                        zoomOnHover
                      />
                      <span className="absolute top-2.5 start-2.5 z-[2] inline-flex items-center gap-1 rounded-full bg-navy-900/90 px-2.5 py-1 text-[10px] font-bold text-gold-300 shadow-sm backdrop-blur-sm">
                        <ShieldCheck className="h-3 w-3" />
                        {roomCta.bestDirectRate}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-6">
                      <h3 className="font-serif text-2xl font-semibold text-navy-900">
                        {name}
                      </h3>
                      <p className="mt-2 text-sm text-charcoal-700">{shortDesc}</p>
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

                      <div className="mt-4 rounded-xl border border-gold-200 bg-gold-50/70 px-3.5 py-2 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-navy-900">
                            {roomCta.directRatePerNight}
                          </span>
                          <div className="flex items-center gap-1.5 font-bold text-navy-900" dir="ltr">
                            <span>{formatMoney(room.defaultPriceEgp, "EGP", locale)}</span>
                            <span className="text-slate-400">|</span>
                            <span className="text-gold-700">
                              {formatMoney(room.defaultPriceUsd, "USD", locale)}
                            </span>
                          </div>
                        </div>
                        {isLargeBedRoom(room) && (
                          <div className="text-[11px] font-semibold text-gold-800 border-t border-gold-200/70 pt-1">
                            {getLargeBedUiText(locale).dualRateCardHint}
                          </div>
                        )}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2">
                        <Link
                          href={`/rooms/${room.slug}`}
                          className="btn-outline !py-2 !text-xs text-center"
                        >
                          {t.rooms.viewDetails}
                        </Link>
                        <Link
                          href={`/booking?room=${room.id}`}
                          className="btn-gold !py-2 !text-xs font-extrabold text-center shadow-sm"
                        >
                          {t.rooms.requestBooking}
                        </Link>
                        <a
                          href={waRoomHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                        >
                          <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{roomCta.bookViaWhatsApp}</span>
                        </a>
                        <a
                          href={OFFICIAL_BOOKING_COM_URL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#003580] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#00265e]"
                        >
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{roomCta.bookOnBookingCom}</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </ScrollReveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Unit Distribution (25 Units / 69 Guests) & Smart Guest Allocation System */}
      <AccommodationSuiteSection
        locale={locale}
        whatsappNumber={profile.whatsappNumber}
      />

      {/* 4. Check-in, Stay Policies & Verified Facilities (#stay-policies) */}
      <section id="stay-policies" className="section-padding bg-sand-100 border-t border-sand-200">
        <div className="container-hotel space-y-14">
          <div className="space-y-8">
            <SectionHeading
              align="center"
              eyebrow={t.booking.processNoticeTitle}
              title={t.home.workflowTitle}
              subtitle={about.stayRulesHighlight}
            />
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
              {t.booking.processSteps.map((step, idx) => (
                <ScrollReveal key={step} delayMs={idx * 45}>
                  <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-sand-200 bg-white p-4 text-center shadow-sm">
                    <ShieldCheck className="mb-2 h-5 w-5 text-gold-600" />
                    <span className="text-xs font-semibold text-navy-900">
                      {step}
                    </span>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>

          <div className="space-y-8 border-t border-sand-200 pt-10">
            <SectionHeading
              align="center"
              eyebrow={t.nav.services}
              title={t.home.facilitiesTitle}
              subtitle={t.home.facilitiesSubtitle}
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {VERIFIED_FACILITY_KEYS.map((key, idx) => {
                const item = t.facilities[key];
                return (
                  <ScrollReveal key={key} delayMs={Math.min(idx * 50, 250)}>
                    <div className="card-hotel h-full p-6 space-y-2.5 hover:-translate-y-1 hover:border-gold-300 hover:shadow-elevated">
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
                      <p className="text-sm text-charcoal-700">{item.desc}</p>
                    </div>
                  </ScrollReveal>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/booking"
              className="btn-gold !px-8 !py-3.5 !text-base font-extrabold shadow-lg hover:scale-105"
            >
              {t.hero.ctaPrimary}
            </Link>
            <a
              href={OFFICIAL_BOOKING_COM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#003580] px-6 py-3.5 text-sm font-extrabold text-white shadow-md transition hover:bg-[#00265e]"
            >
              <ExternalLink className="h-4 w-4" />
              {roomCta.bookOnBookingCom}
            </a>
            <a
              href={profile.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              {roomCta.bookViaWhatsApp}
            </a>
          </div>
        </div>
      </section>

      {/* Authentic Guest Reviews */}
      {reviews.length > 0 && <GuestReviewsSection reviews={reviews} locale={locale} />}

      {/* Official Social Media Hub & Direct Booking Showcase (#social) */}
      <SocialHubSection locale={locale} />

      {/* Why Choose Keylany Hotel (#why-choose-us) */}
      <WhyChooseUsSection locale={locale} />

      {/* Hotel Services & Amenities (#services) */}
      <HotelServicesSection locale={locale} />

      {/* Aswan Tours & Excursions Showcase (#tours) */}
      <AswanToursShowcaseSection
        tours={tours}
        locale={locale}
        whatsappNumber={profile.whatsappNumber}
      />

      {/* 5. Geo-Location Portal, Google Maps Spotlight, Nearby Distances & Interactive Aswan Map (#location) */}
      <LocationPortalSection
        locale={locale}
        profile={profile}
        attractions={attractions}
        tours={tours}
      />

      {/* 6. Final High-Converting Hospitality Booking CTA */}
      <FinalBookingCtaSection locale={locale} profile={profile} />
    </div>
  );
}
