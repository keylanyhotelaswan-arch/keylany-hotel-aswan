"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Car,
  Compass,
  ExternalLink,
  Footprints,
  Landmark,
  MapPin,
  MessageCircle,
  Navigation,
  Plane,
  Ship,
  ShoppingBag,
  Sparkles,
  Train,
  Trees,
  X,
} from "lucide-react";
import { InteractiveAswanMap } from "@/components/hotel/InteractiveAswanMap";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import type {
  AttractionCategory,
  AswanAttraction,
  HotelProfileSettings,
  Locale,
  TourItem,
} from "@/types/hotel";

function CategoryIcon({
  category,
  slug,
}: {
  category: AttractionCategory;
  slug: string;
}) {
  if (slug.includes("airport")) return <Plane className="h-5 w-5" />;
  if (slug.includes("railway")) return <Train className="h-5 w-5" />;
  if (slug.includes("felucca")) return <Ship className="h-5 w-5" />;
  if (category === "monuments") return <Landmark className="h-5 w-5" />;
  if (category === "islands_nature") return <Trees className="h-5 w-5" />;
  if (category === "markets_leisure") return <ShoppingBag className="h-5 w-5" />;
  if (category === "nubian_heritage") return <Sparkles className="h-5 w-5" />;
  return <MapPin className="h-5 w-5" />;
}

export function AswanAttractionsShowcase({
  attractions,
  tours,
  profile,
  locale,
}: {
  attractions: AswanAttraction[];
  tours: TourItem[];
  profile: HotelProfileSettings;
  locale: Locale;
}) {
  const copy = getLocationPortalCopy(locale);
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | "monuments" | "islands_nature" | "nubian_heritage" | "markets_leisure"
  >("all");
  const [activeModal, setActiveModal] = useState<AswanAttraction | null>(null);

  const nearbyHubs = useMemo(
    () => attractions.filter((a) => a.showInNearby),
    [attractions]
  );

  const showcaseAttractions = useMemo(
    () => attractions.filter((a) => a.showInAttractions),
    [attractions]
  );

  const filteredAttractions = useMemo(() => {
    if (selectedCategory === "all") return showcaseAttractions;
    return showcaseAttractions.filter((a) => a.category === selectedCategory);
  }, [showcaseAttractions, selectedCategory]);

  const tourBySlug = useMemo(() => {
    const map = new Map<string, TourItem>();
    tours.forEach((t) => map.set(t.slug, t));
    return map;
  }, [tours]);

  const modalLinkedTours = useMemo(() => {
    if (!activeModal) return [];
    return activeModal.linkedTourSlugs
      .map((slug) => tourBySlug.get(slug))
      .filter((t): t is TourItem => Boolean(t));
  }, [activeModal, tourBySlug]);

  const categoryTabs: Array<{
    key:
      | "all"
      | "monuments"
      | "islands_nature"
      | "nubian_heritage"
      | "markets_leisure";
    label: string;
  }> = [
    { key: "all", label: copy.allCategories },
    { key: "monuments", label: copy.categories.monuments },
    { key: "islands_nature", label: copy.categories.islands_nature },
    { key: "nubian_heritage", label: copy.categories.nubian_heritage },
    { key: "markets_leisure", label: copy.categories.markets_leisure },
  ];

  return (
    <div className="space-y-14">
      {/* 1. Nearby Key Locations & Distances Grid (4 Places) */}
      <div className="space-y-6">
        <div className="text-center max-w-3xl mx-auto space-y-2">
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            {copy.nearbyHeading}
          </h3>
          <p className="text-sm text-slate-600">{copy.nearbySubheading}</p>
        </div>

        <div
          data-testid="nearby-distances-grid"
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {nearbyHubs.map((hub) => {
            const name = pickLocalized(hub.names, locale);
            const shortDesc = pickLocalized(hub.shortDescriptions, locale);
            const walk = hub.walkTime ? pickLocalized(hub.walkTime, locale) : null;
            const drive = hub.driveTime ? pickLocalized(hub.driveTime, locale) : null;

            return (
              <div
                key={hub.id}
                data-testid={`nearby-card-${hub.slug}`}
                className="flex h-full flex-col justify-between rounded-2xl border border-sand-200 bg-white p-5 shadow-card transition-transform duration-200 hover:-translate-y-0.5 hover:border-gold-400"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-gold-400 shrink-0">
                      <CategoryIcon category={hub.category} slug={hub.slug} />
                    </span>
                    <div className="text-end">
                      <span
                        dir="ltr"
                        className="inline-block rounded-lg bg-gold-50 border border-gold-300 px-2.5 py-1 text-xs font-extrabold text-navy-900"
                      >
                        {hub.distanceLabel}
                      </span>
                      {hub.isIndicative && (
                        <div className="mt-0.5 text-[10px] font-medium text-slate-500">
                          {copy.indicativeBadge}
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-serif text-lg font-bold text-navy-900">
                      {name}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {shortDesc}
                    </p>
                  </div>

                  <div className="space-y-1 border-t border-sand-200 pt-2.5 text-xs text-charcoal-700">
                    {walk && (
                      <div className="flex items-center gap-1.5">
                        <Footprints className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{walk}</span>
                      </div>
                    )}
                    {drive && (
                      <div className="flex items-center gap-1.5">
                        <Car className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                        <span>{drive}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-2 border-t border-sand-200/70">
                  <a
                    href={hub.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-navy-900 px-3 py-2 text-xs font-bold text-white transition hover:bg-navy-800"
                  >
                    <Navigation className="h-3.5 w-3.5 text-gold-400 shrink-0" />
                    <span>{copy.directionsBtn}</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveModal(hub)}
                    className="rounded-xl border border-sand-300 bg-sand-50 px-3 py-2 text-xs font-semibold text-navy-900 hover:border-gold-400"
                  >
                    {copy.fullGuideBtn}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Explore Aswan Attractions (15 Landmarks Across 4 Categories) */}
      <div id="explore-aswan" className="space-y-7 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-300 bg-gold-50 px-3.5 py-1 text-xs font-extrabold text-gold-800">
            <Compass className="h-3.5 w-3.5" />
            <span>KEYLANY ASWAN GUIDE</span>
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
            {copy.attractionsHeading}
          </h3>
          <p className="text-sm text-slate-600">{copy.attractionsSubheading}</p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categoryTabs.map((tab) => {
            const active = selectedCategory === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                data-testid={`attraction-tab-${tab.key}`}
                onClick={() => setSelectedCategory(tab.key)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-bold transition ${
                  active
                    ? "bg-navy-900 text-gold-300 shadow-md"
                    : "border border-sand-200 bg-white text-navy-900 hover:border-gold-400 hover:bg-gold-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Visual Cards Grid */}
        <div
          data-testid="aswan-attractions-grid"
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredAttractions.map((item) => {
            const name = pickLocalized(item.names, locale);
            const shortDesc = pickLocalized(item.shortDescriptions, locale);
            const altText = pickLocalized(item.altTexts, locale, name);
            const linkedCount = item.linkedTourSlugs.filter((s) =>
              tourBySlug.has(s)
            ).length;

            return (
              <article
                key={item.id}
                data-testid={`attraction-card-${item.slug}`}
                className="card-hotel group flex h-full flex-col overflow-hidden hover:-translate-y-0.5 hover:border-gold-400"
              >
                <button
                  type="button"
                  onClick={() => setActiveModal(item)}
                  className="relative aspect-[16/10] w-full overflow-hidden bg-sand-100 text-start focus-visible:outline-none"
                >
                  <img
                    src={item.imageUrl}
                    alt={altText}
                    width={800}
                    height={520}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-200 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    dir="ltr"
                    className="absolute top-2.5 start-2.5 rounded-full bg-navy-900/90 px-2.5 py-1 text-[11px] font-bold text-gold-300 shadow-sm"
                  >
                    {item.distanceLabel}
                  </span>
                  <span className="absolute bottom-2.5 start-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-navy-900 shadow-sm">
                    {copy.categories[item.category]}
                  </span>
                </button>

                <div className="flex flex-1 flex-col p-5 space-y-3">
                  <div>
                    <h4 className="font-serif text-xl font-bold text-navy-900">
                      {name}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 line-clamp-3">
                      {shortDesc}
                    </p>
                  </div>

                  <div className="mt-auto space-y-2.5 pt-3 border-t border-sand-200 text-xs text-charcoal-700">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-navy-900">
                        <CategoryIcon category={item.category} slug={item.slug} />
                        <span>{pickLocalized(item.transportMode, locale)}</span>
                      </span>
                      {linkedCount > 0 && (
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                          {linkedCount} {locale === "ar" ? "رحلة متاحة" : "Tour(s)"}
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveModal(item)}
                        className="btn-primary !py-2 !px-3 !text-xs text-center"
                      >
                        {copy.fullGuideBtn}
                      </button>
                      <a
                        href={item.mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-outline !py-2 !px-3 !text-xs text-center"
                      >
                        <Navigation className="h-3.5 w-3.5 text-gold-600 shrink-0" />
                        <span>{copy.directionsBtn}</span>
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 3. Comprehensive Interactive Map */}
      <InteractiveAswanMap
        attractions={attractions}
        profile={profile}
        locale={locale}
        onSelectAttraction={(attr) => setActiveModal(attr)}
      />

      {/* 4. Interactive Landmark Quick-View Modal */}
      {activeModal && (
        <div
          data-testid="attraction-detail-modal"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/80 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => setActiveModal(null)}
        >
          <div
            className="animate-modal-enter relative my-8 w-full max-w-3xl overflow-hidden rounded-3xl border border-gold-300/70 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveModal(null)}
              aria-label="Close modal"
              className="absolute end-4 top-4 z-10 rounded-full bg-navy-900/90 p-2 text-white shadow-lg hover:bg-navy-800"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/9] w-full bg-sand-100">
              <img
                src={activeModal.imageUrl}
                alt={pickLocalized(activeModal.altTexts, locale)}
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-3 start-4 rounded-full bg-navy-900/90 px-3.5 py-1 text-xs font-bold text-gold-300">
                {copy.categories[activeModal.category]}
              </span>
            </div>

            <div className="p-6 sm:p-8 space-y-5 max-h-[65vh] overflow-y-auto">
              <div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-navy-900">
                  {pickLocalized(activeModal.names, locale)}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {pickLocalized(activeModal.descriptions, locale)}
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border border-sand-200 bg-sand-50 p-4 text-xs">
                <div>
                  <div className="text-slate-500 font-semibold">{copy.distanceLabel}</div>
                  <div className="font-extrabold text-navy-900 mt-0.5" dir="ltr">
                    {activeModal.distanceLabel}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 font-semibold">
                    {activeModal.walkTime ? copy.walkLabel : copy.driveLabel}
                  </div>
                  <div className="font-bold text-navy-900 mt-0.5">
                    {activeModal.walkTime
                      ? pickLocalized(activeModal.walkTime, locale)
                      : activeModal.driveTime
                        ? pickLocalized(activeModal.driveTime, locale)
                        : "—"}
                  </div>
                </div>
                <div>
                  <div className="text-slate-500 font-semibold">{copy.transportLabel}</div>
                  <div className="font-bold text-navy-900 mt-0.5">
                    {pickLocalized(activeModal.transportMode, locale)}
                  </div>
                </div>
              </div>

              {/* Linked Registered Tours */}
              <div className="rounded-2xl border border-gold-300/70 bg-gold-50/50 p-4 space-y-3">
                <h4 className="font-serif text-base font-bold text-navy-900">
                  {copy.linkedToursTitle}
                </h4>

                {modalLinkedTours.length > 0 ? (
                  <div className="space-y-2.5">
                    {modalLinkedTours.map((tour) => (
                      <div
                        key={tour.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand-200 bg-white p-3 text-xs"
                      >
                        <div>
                          <div className="font-bold text-navy-900">
                            {pickLocalized(tour.titles, locale)}
                          </div>
                          <div className="text-slate-600 mt-0.5" dir="ltr">
                            {copy.sharedOptionLabel}:{" "}
                            <strong>{formatMoney(tour.price, tour.currency, locale)}</strong>
                            {tour.privatePrice ? (
                              <>
                                {" · "}
                                {copy.privateOptionLabel}:{" "}
                                <strong>
                                  {formatMoney(tour.privatePrice, tour.currency, locale)}
                                </strong>
                              </>
                            ) : null}
                          </div>
                        </div>
                        <Link
                          href={`/tours/${tour.slug}`}
                          onClick={() => setActiveModal(null)}
                          className="btn-gold !py-2 !px-3.5 !text-xs font-extrabold"
                        >
                          {copy.exploreTourBtn}
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-slate-700">
                    <p>{copy.noLinkedTourNote}</p>
                    <a
                      href={buildWhatsAppUrl(
                        `${pickLocalized(activeModal.names, locale)} (${activeModal.distanceLabel})`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-500"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>{copy.askWhatsAppBtn}</span>
                    </a>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={`/explore/${activeModal.slug}`}
                  onClick={() => setActiveModal(null)}
                  className="btn-gold !px-5 !py-2.5 !text-xs sm:!text-sm font-extrabold"
                >
                  {copy.fullGuideBtn}
                </Link>
                <a
                  href={activeModal.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary !px-5 !py-2.5 !text-xs sm:!text-sm"
                >
                  <ExternalLink className="h-4 w-4" />
                  <span>{copy.openMapsBtn}</span>
                </a>
                <Link
                  href="/booking"
                  onClick={() => setActiveModal(null)}
                  className="btn-outline !px-5 !py-2.5 !text-xs sm:!text-sm"
                >
                  {copy.bookStayBtn}
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
