import type { Metadata } from "next";
import Link from "next/link";
import { Compass, MessageCircle, Navigation } from "lucide-react";
import { GoogleMapsSpotlight } from "@/components/hotel/GoogleMapsSpotlight";
import { TourAndTransferBooking } from "@/components/hotel/TourAndTransferBooking";
import { SectionHeading } from "@/components/ui/primitives";
import { getHotelProfile } from "@/features/admin/content-service";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { listTours } from "@/features/tours/service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getTranslations(locale);
  return {
    title: t.tours.title,
    description: t.tours.subtitle,
    alternates: { canonical: "/tours" },
  };
}

export default async function ToursPage() {
  const [locale, profile, tours] = await Promise.all([
    getServerLocale(),
    getHotelProfile(),
    listTours(true),
  ]);
  const t = getTranslations(locale);
  const locCopy = getLocationPortalCopy(locale);

  const sightseeing = tours.filter((x) => x.category === "sightseeing");
  const transfers = tours.filter((x) => x.category === "transfer");

  return (
    <div className="section-padding bg-sand-50/50">
      <div className="container-hotel space-y-12">
        <SectionHeading
          as="h1"
          eyebrow={t.brandName}
          title={t.tours.title}
          subtitle={t.tours.subtitle}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-10">
            <section className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-navy-900 flex items-center gap-2">
                <Compass className="h-5 w-5 text-gold-600" />
                <span>{t.tours.sightseeingTitle}</span>
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {sightseeing.map((tour) => (
                  <article
                    key={tour.id}
                    className="card-hotel flex flex-col justify-between p-5 space-y-4 hover:-translate-y-0.5 hover:border-gold-400"
                  >
                    <div className="space-y-2">
                      <h3 className="font-serif text-xl font-bold text-navy-900">
                        {pickLocalized(tour.titles, locale)}
                      </h3>
                      <p className="text-xs sm:text-sm leading-relaxed text-slate-600">
                        {pickLocalized(tour.descriptions, locale)}
                      </p>
                      {tour.duration && (
                        <div className="text-xs font-semibold text-gold-700">
                          {pickLocalized(tour.duration, locale)}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-sand-200 pt-3 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-lg font-extrabold text-navy-900" dir="ltr">
                          {formatMoney(tour.price, tour.currency, locale)}
                        </span>
                        <span className="text-xs text-slate-500">
                          {pickLocalized(tour.pricingUnit, locale)}
                        </span>
                      </div>
                      {tour.privatePrice && (
                        <div className="text-xs font-semibold text-gold-800" dir="ltr">
                          {locCopy.privateOptionLabel}:{" "}
                          {formatMoney(tour.privatePrice, tour.currency, locale)}
                        </div>
                      )}
                      <Link
                        href={`/tours/${tour.slug}`}
                        className="btn-gold w-full !py-2.5 !text-xs font-extrabold text-center"
                      >
                        {locCopy.exploreTourBtn}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section className="space-y-5">
              <h2 className="font-serif text-2xl font-bold text-navy-900 flex items-center gap-2">
                <Navigation className="h-5 w-5 text-gold-600" />
                <span>{t.tours.transfersTitle}</span>
              </h2>
              <div className="grid gap-5 sm:grid-cols-2">
                {transfers.map((tr) => (
                  <article
                    key={tr.id}
                    className="card-hotel flex flex-col justify-between p-5 space-y-3"
                  >
                    <div>
                      <h3 className="font-serif text-lg font-bold text-navy-900">
                        {pickLocalized(tr.titles, locale)}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600">
                        {pickLocalized(tr.descriptions, locale)}
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-sand-200 pt-3">
                      <span className="font-extrabold text-navy-900" dir="ltr">
                        {formatMoney(tr.price, tr.currency, locale)}
                      </span>
                      <Link
                        href={`/tours/${tr.slug}`}
                        className="btn-primary !py-2 !px-3.5 !text-xs"
                      >
                        {locCopy.exploreTourBtn}
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <TourAndTransferBooking mode="transfer" locale={locale} />
            <GoogleMapsSpotlight locale={locale} profile={profile} compact />
            <div className="card-hotel p-5 text-xs text-slate-600 space-y-3">
              <p>{t.tours.catalogNote}</p>
              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 font-bold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                <span>WhatsApp (01124809095)</span>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
