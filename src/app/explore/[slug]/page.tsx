import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Car,
  Compass,
  ExternalLink,
  Footprints,
  MapPin,
  MessageCircle,
  Navigation,
} from "lucide-react";
import { GoogleMapsSpotlight } from "@/components/hotel/GoogleMapsSpotlight";
import { getHotelProfile } from "@/features/admin/content-service";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { getAttractionBySlug, listAttractions } from "@/features/attractions/service";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { listTours } from "@/features/tours/service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [locale, attraction] = await Promise.all([
    getServerLocale(),
    getAttractionBySlug(slug),
  ]);
  if (!attraction) {
    return { title: "Attraction Not Found" };
  }
  const name = pickLocalized(attraction.names, locale);
  const desc = pickLocalized(attraction.descriptions, locale);
  return {
    title: `${name} | Keylany Hotel Aswan`,
    description: desc.slice(0, 158),
    keywords: [
      name,
      "Things to Do in Aswan",
      "Best Attractions in Aswan Egypt",
      "Keylany Hotel Aswan",
      "Hotel Near " + attraction.names.en,
    ],
    openGraph: {
      title: `${name} — ${attraction.distanceLabel} from Keylany Hotel Aswan`,
      description: desc.slice(0, 158),
      images: [{ url: attraction.imageUrl }],
    },
    alternates: {
      canonical: `/explore/${attraction.slug}`,
      languages: {
        "x-default": `${siteUrl}/explore/${attraction.slug}`,
        ar: `${siteUrl}/explore/${attraction.slug}`,
        en: `${siteUrl}/explore/${attraction.slug}`,
        it: `${siteUrl}/explore/${attraction.slug}`,
        es: `${siteUrl}/explore/${attraction.slug}`,
        fr: `${siteUrl}/explore/${attraction.slug}`,
        de: `${siteUrl}/explore/${attraction.slug}`,
        ru: `${siteUrl}/explore/${attraction.slug}`,
        zh: `${siteUrl}/explore/${attraction.slug}`,
        ja: `${siteUrl}/explore/${attraction.slug}`,
      },
    },
  };
}

export default async function AttractionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [locale, attraction, profile, allTours, allAttractions] =
    await Promise.all([
      getServerLocale(),
      getAttractionBySlug(slug),
      getHotelProfile(),
      listTours(true),
      listAttractions({ activeOnly: true }),
    ]);

  if (!attraction || !attraction.isActive) {
    notFound();
  }

  const t = getTranslations(locale);
  const copy = getLocationPortalCopy(locale);
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft;
  const name = pickLocalized(attraction.names, locale);
  const description = pickLocalized(attraction.descriptions, locale);
  const altText = pickLocalized(attraction.altTexts, locale, name);

  const tourBySlug = new Map(allTours.map((tour) => [tour.slug, tour]));
  const linkedTours = attraction.linkedTourSlugs
    .map((s) => tourBySlug.get(s))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const relatedLandmarks = allAttractions
    .filter((a) => a.slug !== attraction.slug && a.showInAttractions)
    .slice(0, 3);

  const attractionJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristAttraction",
    name,
    description,
    image: attraction.imageUrl,
    hasMap: attraction.mapsUrl,
    geo: {
      "@type": "GeoCoordinates",
      latitude: attraction.latitude,
      longitude: attraction.longitude,
    },
    isAccessibleForFree: false,
  };

  return (
    <div className="section-padding bg-sand-50/50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(attractionJsonLd) }}
      />

      <div className="container-hotel space-y-10">
        <div>
          <Link
            href="/#location"
            className="inline-flex items-center gap-2 rounded-xl border border-gold-300 bg-white px-4 py-2 text-sm font-bold text-navy-900 shadow-sm transition hover:bg-gold-50"
          >
            <BackIcon className="h-4 w-4 text-gold-600" />
            <span>{copy.sectionTitle}</span>
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7 space-y-6">
            <div className="overflow-hidden rounded-3xl border border-gold-300/70 bg-white shadow-card">
              <img
                src={attraction.imageUrl}
                alt={altText}
                width={800}
                height={520}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>

            <div className="card-hotel p-6 sm:p-8 space-y-5">
              <span className="inline-flex rounded-full bg-gold-50 border border-gold-300 px-3.5 py-1 text-xs font-extrabold text-navy-900">
                {copy.categories[attraction.category]}
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-navy-900">
                {name}
              </h1>
              <p className="text-base leading-relaxed text-slate-700">
                {description}
              </p>

              <div className="grid gap-4 sm:grid-cols-3 rounded-2xl border border-sand-200 bg-sand-50 p-4 text-xs">
                <div>
                  <div className="text-slate-500 font-semibold">
                    {copy.distanceLabel}
                  </div>
                  <div className="mt-1 text-base font-extrabold text-navy-900" dir="ltr">
                    {attraction.distanceLabel}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 font-semibold">
                    {attraction.walkTime ? copy.walkLabel : copy.driveLabel}
                  </div>
                  <div className="mt-1 font-bold text-navy-900 flex items-center gap-1.5">
                    {attraction.walkTime ? (
                      <Footprints className="h-4 w-4 text-emerald-600 shrink-0" />
                    ) : (
                      <Car className="h-4 w-4 text-gold-600 shrink-0" />
                    )}
                    <span>
                      {attraction.walkTime
                        ? pickLocalized(attraction.walkTime, locale)
                        : attraction.driveTime
                          ? pickLocalized(attraction.driveTime, locale)
                          : "—"}
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 font-semibold">
                    {copy.transportLabel}
                  </div>
                  <div className="mt-1 font-bold text-navy-900 flex items-center gap-1.5">
                    <Compass className="h-4 w-4 text-gold-600 shrink-0" />
                    <span>{pickLocalized(attraction.transportMode, locale)}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href={attraction.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-gold !px-6 !py-3 font-extrabold"
                >
                  <Navigation className="h-4 w-4" />
                  <span>{copy.directionsBtn}</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <Link href="/booking" className="btn-primary !px-6 !py-3">
                  {copy.bookStayBtn}
                </Link>
              </div>
            </div>

            {/* Linked Approved Tours Section */}
            <div className="card-hotel p-6 sm:p-8 space-y-4 border-gold-300/60">
              <h2 className="font-serif text-2xl font-bold text-navy-900">
                {copy.linkedToursTitle}
              </h2>

              {linkedTours.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {linkedTours.map((tour) => (
                    <div
                      key={tour.id}
                      className="flex flex-col justify-between rounded-2xl border border-sand-200 bg-sand-50/70 p-4 space-y-3"
                    >
                      <div>
                        <h3 className="font-serif text-lg font-bold text-navy-900">
                          {pickLocalized(tour.titles, locale)}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 line-clamp-2">
                          {pickLocalized(tour.descriptions, locale)}
                        </p>
                      </div>
                      <div className="space-y-2 border-t border-sand-200 pt-3">
                        <div className="text-sm font-extrabold text-navy-900" dir="ltr">
                          {formatMoney(tour.price, tour.currency, locale)}{" "}
                          <span className="text-xs font-normal text-slate-500">
                            ({pickLocalized(tour.pricingUnit, locale)})
                          </span>
                        </div>
                        {tour.privatePrice && (
                          <div className="text-xs font-semibold text-gold-800" dir="ltr">
                            {copy.privateOptionLabel}:{" "}
                            {formatMoney(tour.privatePrice, tour.currency, locale)}
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Link
                            href={`/tours/${tour.slug}`}
                            className="btn-gold flex-1 !py-2 !text-xs font-extrabold text-center"
                          >
                            {copy.exploreTourBtn}
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-gold-300 bg-gold-50/60 p-5 space-y-3">
                  <p className="text-sm text-slate-700">{copy.noLinkedTourNote}</p>
                  <a
                    href={buildWhatsAppUrl(
                      `${name} - ${copy.askWhatsAppBtn}`,
                      profile.whatsappNumber
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-500"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{copy.askWhatsAppBtn} (01124809095)</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <GoogleMapsSpotlight locale={locale} profile={profile} compact />

            <div className="card-hotel p-5 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
                <MapPin className="h-4 w-4 text-gold-600" />
                <span>{copy.attractionsHeading}</span>
              </div>
              <div className="space-y-2.5">
                {relatedLandmarks.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/explore/${rel.slug}`}
                    className="flex items-center gap-3 rounded-xl border border-sand-200 bg-sand-50/70 p-2.5 transition hover:border-gold-400 hover:bg-gold-50"
                  >
                    <img
                      src={rel.imageUrl}
                      alt={pickLocalized(rel.altTexts, locale)}
                      width={72}
                      height={54}
                      loading="lazy"
                      className="h-14 w-18 shrink-0 rounded-lg object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-navy-900">
                        {pickLocalized(rel.names, locale)}
                      </div>
                      <div className="text-xs text-gold-700 font-semibold" dir="ltr">
                        {rel.distanceLabel}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <Link href="/tours" className="btn-outline w-full !text-xs">
                {t.tours.title}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
