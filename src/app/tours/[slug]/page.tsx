import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Clock } from "lucide-react";
import { GoogleMapsSpotlight } from "@/components/hotel/GoogleMapsSpotlight";
import { TourAndTransferBooking } from "@/components/hotel/TourAndTransferBooking";
import { getHotelProfile } from "@/features/admin/content-service";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { getTourBySlug } from "@/features/tours/service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [locale, tour] = await Promise.all([
    getServerLocale(),
    getTourBySlug(slug),
  ]);
  if (!tour) return { title: "Tour Not Found" };
  return {
    title: `${pickLocalized(tour.titles, locale)} | Keylany Hotel Aswan`,
    description: pickLocalized(tour.descriptions, locale),
    alternates: { canonical: `/tours/${tour.slug}` },
  };
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [locale, tour, profile] = await Promise.all([
    getServerLocale(),
    getTourBySlug(slug),
    getHotelProfile(),
  ]);

  if (!tour || !tour.isActive) {
    notFound();
  }

  const t = getTranslations(locale);
  const locCopy = getLocationPortalCopy(locale);
  const BackIcon = locale === "ar" ? ArrowRight : ArrowLeft;
  const title = pickLocalized(tour.titles, locale);
  const description = pickLocalized(tour.descriptions, locale);
  const notes = pickLocalized(tour.notes, locale);

  return (
    <div className="section-padding bg-sand-50/50">
      <div className="container-hotel space-y-8">
        <div>
          <Link
            href="/tours"
            className="inline-flex items-center gap-2 rounded-xl border border-gold-300 bg-white px-4 py-2 text-sm font-bold text-navy-900 shadow-sm hover:bg-gold-50"
          >
            <BackIcon className="h-4 w-4 text-gold-600" />
            <span>{t.tours.title}</span>
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            <div className="card-hotel p-6 sm:p-8 space-y-5">
              <h1 className="font-serif text-3xl font-bold text-navy-900">
                {title}
              </h1>
              <p className="text-base leading-relaxed text-slate-700">
                {description}
              </p>

              <div className="grid gap-4 sm:grid-cols-2 rounded-2xl border border-gold-200 bg-gold-50/70 p-4">
                <div>
                  <div className="text-xs font-semibold text-slate-600">
                    {locCopy.sharedOptionLabel}
                  </div>
                  <div className="text-2xl font-extrabold text-navy-900 mt-0.5" dir="ltr">
                    {formatMoney(tour.price, tour.currency, locale)}{" "}
                    <span className="text-xs font-medium text-slate-500">
                      ({pickLocalized(tour.pricingUnit, locale)})
                    </span>
                  </div>
                </div>
                {tour.privatePrice && (
                  <div>
                    <div className="text-xs font-semibold text-slate-600">
                      {locCopy.privateOptionLabel}
                    </div>
                    <div className="text-2xl font-extrabold text-gold-800 mt-0.5" dir="ltr">
                      {formatMoney(tour.privatePrice, tour.currency, locale)}
                    </div>
                  </div>
                )}
              </div>

              {tour.duration && (
                <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                  <Clock className="h-4 w-4 text-gold-600" />
                  <span>{pickLocalized(tour.duration, locale)}</span>
                </div>
              )}

              {notes && (
                <div className="flex items-start gap-2 rounded-xl bg-sand-50 p-3.5 text-sm text-slate-700 border border-sand-200">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{notes}</span>
                </div>
              )}
            </div>

            <GoogleMapsSpotlight locale={locale} profile={profile} compact />
          </div>

          <div className="lg:col-span-5">
            <TourAndTransferBooking
              mode={tour.category}
              tour={tour}
              locale={locale}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
