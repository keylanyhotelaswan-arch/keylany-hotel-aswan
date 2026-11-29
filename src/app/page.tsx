import type { Metadata } from "next";
import Link from "next/link";
import {
  BedDouble,
  Building2,
  Clock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { AccommodationSuiteSection } from "@/components/hotel/AccommodationSuiteSection";
import { GuestReviewsSection } from "@/components/hotel/GuestReviewsSection";
import { VideoHeroSection } from "@/components/hotel/VideoHeroSection";
import { AuthenticHotelImage, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import { VERIFIED_FACILITY_KEYS } from "@/config/hotel";
import {
  getPublishedSiteContent,
  getSiteContentVersionById,
} from "@/features/admin/cms-service";
import { getHotelProfile } from "@/features/admin/content-service";
import { getSeoOverride, listGuestReviews } from "@/features/admin/seo-service";
import { buildRoomInquiryWhatsAppUrl } from "@/features/booking/whatsapp";
import {
  formatMoney,
  pickLocalized,
} from "@/features/localization/dictionary";
import {
  getServerLocale,
  getTranslations,
} from "@/features/localization/server";
import { formatRoomCapacityLabel } from "@/features/rooms/capacity-display";
import { listRooms } from "@/features/rooms/service";
import { getCurrentStaff } from "@/lib/auth";
import type { Locale } from "@/types/hotel";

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
      : locale === "it"
        ? "Keylany Hotel Aswan | Hotel nel Centro di Assuan, Egitto"
        : locale === "es"
          ? "Keylany Hotel Aswan | Hotel en el Centro de Asuán, Egipto"
          : "Keylany Hotel Aswan | Hotel in Aswan Downtown, Egypt");
  const description =
    (seo && pickLocalized(seo.description, locale)) ||
    (locale === "ar"
      ? "فندق الكيلاني أسوان يقدم غرفاً مريحة وخدمات مميزة في الشارع الجديد بوسط مدينة أسوان أمام صيدلية المناهري مع حجز مباشر وأفضل الأسعار."
      : locale === "it"
        ? "Keylany Hotel Aswan offre 25 camere climatizzate nel cuore di Assuan su Al-Share' Al-Jadeed davanti alla Farmacia Al-Manahry."
        : locale === "es"
          ? "Keylany Hotel Aswan ofrece 25 habitaciones con aire acondicionado en el centro de Asuán en Al-Share' Al-Jadeed frente a la Farmacia Al-Manahry."
          : "Keylany Hotel Aswan offers 25 comfortable air-conditioned rooms on Al-Share' Al-Jadeed opposite Al-Manahry Pharmacy in Downtown Aswan.");
  const kwRaw = seo ? pickLocalized(seo.keywords, locale) : "";
  return {
    title,
    description,
    keywords: kwRaw ? kwRaw.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    robots: seo && !seo.robotsIndex ? { index: false, follow: false } : undefined,
    alternates: { canonical: seo?.canonicalUrl || "/" },
  };
}

const ABOUT_COPY: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    body: string;
    locationLabel: string;
    locationValue: string;
    unitsLabel: string;
    unitsValue: string;
    checkTimesLabel: string;
    anchors: { about: string; rooms: string; policies: string; location: string };
    directRateLabel: string;
    bestRateBadge: string;
    bookViaWa: string;
    stayRulesHighlight: string;
  }
> = {
  ar: {
    eyebrow: "عن فندق الكيلاني أسوان",
    title: "ضيافة أصيلة وراحة فندقية في الشارع الجديد بأسوان",
    body: "يقع فندق الكيلاني – أسوان في قلب وسط البلد (الشارع الجديد – أمام صيدلية المناهري)، ويضم 25 وحدة فندقية متنوعة مكيّفة بحمامات خاصة، مع استقبال يعمل 24 ساعة وتنظيف يومي وسهولة الوصول لكورنيش النيل ومحطة القطار.",
    locationLabel: "العنوان المميز",
    locationValue: "الشارع الجديد – أمام صيدلية المناهري، وسط البلد، أسوان",
    unitsLabel: "الغرف والأجنحة",
    unitsValue: "25 غرفة وجناحاً (حتى 69 نزيلاً)",
    checkTimesLabel: "مواعيد الدخول والمغادرة",
    anchors: {
      about: "عن الفندق",
      rooms: "الغرف والأجنحة",
      policies: "نظام التسكين",
      location: "الموقع",
    },
    directRateLabel: "السعر المباشر / ليلة",
    bestRateBadge: "أفضل سعر مباشر",
    bookViaWa: "احجز عبر واتساب",
    stayRulesHighlight:
      "موعد الدخول (Check-in) الساعة 1:00 PM والمغادرة (Check-out) الساعة 11:00 AM، مع تأكيد الحجز مباشرة عبر الاستقبال.",
  },
  en: {
    eyebrow: "About Keylany Hotel Aswan",
    title: "Authentic Aswan Hospitality on Al-Share' Al-Jadeed",
    body: "Ideally positioned on Al-Share' Al-Jadeed opposite Al-Manahry Pharmacy in Downtown Aswan, Keylany Hotel Aswan offers 25 clean, air-conditioned rooms and family suites with private bathrooms, 24-hour reception care, and effortless walking access to the Nile Corniche and Aswan Train Station.",
    locationLabel: "Prime Address",
    locationValue: "Al-Share' Al-Jadeed, opposite Al-Manahry Pharmacy, Downtown Aswan",
    unitsLabel: "Inventory",
    unitsValue: "25 Rooms & Suites (up to 69 guests)",
    checkTimesLabel: "Check-in & Check-out",
    anchors: {
      about: "About Hotel",
      rooms: "Rooms & Suites",
      policies: "Stay Policies",
      location: "Location",
    },
    directRateLabel: "Direct Rate / Night",
    bestRateBadge: "Best Direct Rate",
    bookViaWa: "Book via WhatsApp",
    stayRulesHighlight:
      "Standard check-in is at 1:00 PM and check-out is at 11:00 AM, with transparent reception verification.",
  },
  it: {
    eyebrow: "Chi Siamo · Keylany Hotel Aswan",
    title: "Ospitalità Autentica su Al-Share' Al-Jadeed ad Assuan",
    body: "Situato in posizione centrale su Al-Share' Al-Jadeed davanti alla Farmacia Al-Manahry nel cuore di Assuan, il Keylany Hotel Aswan offre 25 camere e suite familiari climatizzate con bagno privato, reception 24 ore su 24 e facile accesso al Nilo e alla stazione ferroviaria.",
    locationLabel: "Indirizzo Centrale",
    locationValue: "Al-Share' Al-Jadeed, davanti alla Farmacia Al-Manahry, Assuan",
    unitsLabel: "Camere e Suite",
    unitsValue: "25 Camere e Suite (fino a 69 ospiti)",
    checkTimesLabel: "Orari Check-in e Check-out",
    anchors: {
      about: "Chi Siamo",
      rooms: "Camere e Suite",
      policies: "Regole Soggiorno",
      location: "Posizione",
    },
    directRateLabel: "Tariffa Diretta / Notte",
    bestRateBadge: "Migliore Tariffa",
    bookViaWa: "Prenota su WhatsApp",
    stayRulesHighlight:
      "Check-in alle 1:00 PM e Check-out alle 11:00 AM, con conferma diretta da parte della reception.",
  },
  es: {
    eyebrow: "Sobre Keylany Hotel Aswan",
    title: "Hospitalidad Auténtica en Al-Share' Al-Jadeed, Asuán",
    body: "Ubicado estratégicamente en Al-Share' Al-Jadeed frente a la Farmacia Al-Manahry en el centro de Asuán, Keylany Hotel Aswan ofrece 25 habitaciones y suites familiares climatizadas con baño privado, recepción 24 horas y acceso cercano al Nilo y a la estación de trenes.",
    locationLabel: "Dirección Central",
    locationValue: "Al-Share' Al-Jadeed, frente a la Farmacia Al-Manahry, Asuán",
    unitsLabel: "Unidades",
    unitsValue: "25 Habitaciones y Suites (hasta 69 huéspedes)",
    checkTimesLabel: "Horarios de Estancia",
    anchors: {
      about: "Sobre el Hotel",
      rooms: "Habitaciones y Suites",
      policies: "Normas de Estancia",
      location: "Ubicación",
    },
    directRateLabel: "Tarifa Directa / Noche",
    bestRateBadge: "Mejor Tarifa",
    bookViaWa: "Reservar por WhatsApp",
    stayRulesHighlight:
      "Check-in a la 1:00 PM y Check-out a las 11:00 AM, con confirmación directa de recepción.",
  },
};

export default async function HomePage({
  searchParams,
}: {
  searchParams?: Promise<{ previewVersion?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const [locale, profile, rooms, publishedCms, reviews, staff] =
    await Promise.all([
      getServerLocale(),
      getHotelProfile(),
      listRooms(true),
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
  const about = ABOUT_COPY[locale] ?? ABOUT_COPY.en;
  const address = locale === "ar" ? profile.addressAr : profile.addressEn;

  return (
    <div>
      {isPreview && (
        <div className="bg-amber-100 border-b border-amber-300 px-4 py-2 text-center text-xs font-semibold text-amber-900">
          Visual CMS Draft Preview Mode — Only visible to signed-in staff before publishing.
        </div>
      )}

      {/* 1. Full-Bleed Animated Video Hero + Oversized CTA + Glassmorphic Booking Bar */}
      <VideoHeroSection
        locale={locale}
        t={t}
        profile={profile}
        rooms={rooms}
        eyebrow={pickLocalized(cms.heroEyebrow, locale, t.hero.eyebrow)}
        title={pickLocalized(cms.heroTitle, locale, t.hero.title)}
        subtitle={pickLocalized(cms.heroSubtitle, locale, t.hero.subtitle)}
      />

      {/* Unified Journey Anchor Navigation Strip */}
      <div className="border-b border-sand-200 bg-white/95 py-3 shadow-sm">
        <div className="container-hotel flex flex-wrap items-center justify-center gap-2 sm:gap-4 text-xs font-bold">
          <a
            href="#about"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.about}
          </a>
          <a
            href="#rooms"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.rooms}
          </a>
          <a
            href="#stay-policies"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.policies}
          </a>
          <a
            href="#location"
            className="rounded-full border border-sand-200 bg-sand-50 px-4 py-1.5 text-navy-900 transition hover:border-gold-400 hover:bg-gold-50"
          >
            {about.anchors.location}
          </a>
        </div>
      </div>

      {/* 2. About Keylany Hotel Aswan (#about) */}
      <section id="about" className="section-padding bg-white">
        <div className="container-hotel grid gap-10 lg:grid-cols-12 lg:items-center">
          <ScrollReveal className="space-y-5 lg:col-span-6">
            <SectionHeading
              eyebrow={about.eyebrow}
              title={about.title}
              subtitle={about.body}
            />
            <div className="grid gap-3 sm:grid-cols-3 pt-2 text-xs">
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-3.5 space-y-1">
                <MapPin className="h-4 w-4 text-gold-600" />
                <div className="font-bold text-navy-900">{about.locationLabel}</div>
                <div className="text-charcoal-700">{about.locationValue}</div>
              </div>
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-3.5 space-y-1">
                <Building2 className="h-4 w-4 text-gold-600" />
                <div className="font-bold text-navy-900">{about.unitsLabel}</div>
                <div className="text-charcoal-700">{about.unitsValue}</div>
              </div>
              <div className="rounded-xl border border-sand-200 bg-sand-50 p-3.5 space-y-1">
                <Clock className="h-4 w-4 text-gold-600" />
                <div className="font-bold text-navy-900">{about.checkTimesLabel}</div>
                <div className="text-charcoal-700" dir="ltr">
                  {profile.checkIn} / {profile.checkOut}
                </div>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delayMs={100} className="lg:col-span-6">
            <div className="aspect-[16/10] w-full overflow-hidden pharaonic-gallery-frame">
              <AuthenticHotelImage
                src="/images/uploads/reception/1795735577545-ea481674.jpeg"
                alt={profile.name}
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
                        zoomOnHover
                      />
                      <span className="absolute top-2.5 start-2.5 z-[2] inline-flex items-center gap-1 rounded-full bg-navy-900/90 px-2.5 py-1 text-[10px] font-bold text-gold-300 shadow-sm backdrop-blur-sm">
                        <ShieldCheck className="h-3 w-3" />
                        {about.bestRateBadge}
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

                      <div className="mt-4 flex items-center justify-between rounded-xl border border-gold-200 bg-gold-50/70 px-3.5 py-2 text-xs">
                        <span className="font-semibold text-navy-900">
                          {about.directRateLabel}
                        </span>
                        <div className="flex items-center gap-1.5 font-bold text-navy-900" dir="ltr">
                          <span>{formatMoney(room.defaultPriceEgp, "EGP", locale)}</span>
                          <span className="text-slate-400">|</span>
                          <span className="text-gold-700">
                            {formatMoney(room.defaultPriceUsd, "USD", locale)}
                          </span>
                        </div>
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
                          className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {about.bookViaWa}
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

          <div className="text-center">
            <Link
              href="/booking"
              className="btn-gold !px-8 !py-3.5 !text-base font-extrabold shadow-lg hover:scale-105"
            >
              {t.hero.ctaPrimary}
            </Link>
          </div>
        </div>
      </section>

      {/* Authentic Guest Reviews */}
      {reviews.length > 0 && <GuestReviewsSection reviews={reviews} locale={locale} />}

      {/* 5. Location Showcase (#location) */}
      <section id="location" className="section-padding bg-white border-t border-sand-200">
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
            <p className="text-sm text-charcoal-700">{about.locationValue}</p>
            <div className="border-t border-sand-200 pt-3 text-sm space-y-1.5">
              <div>
                <span className="text-slate-500">{t.common.phone}: </span>
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  dir="ltr"
                  className="font-semibold text-navy-900"
                >
                  {profile.phone}
                </a>
              </div>
              <div className="text-xs text-charcoal-700" dir="ltr">
                {t.common.checkIn}: <strong>{profile.checkIn}</strong> · {t.common.checkOut}:{" "}
                <strong>{profile.checkOut}</strong>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
