import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Clock, Users, XCircle } from "lucide-react";
import { TourAndTransferBooking } from "@/components/hotel/TourAndTransferBooking";
import { pickLocalized, formatMoney } from "@/features/localization/dictionary";
import { getServerLocale } from "@/features/localization/server";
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
  };
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [locale, tour] = await Promise.all([
    getServerLocale(),
    getTourBySlug(slug),
  ]);
  if (!tour || !tour.isActive) notFound();

  const isAr = locale === "ar";
  const title = pickLocalized(tour.titles, locale);
  const desc = pickLocalized(tour.descriptions, locale);
  const duration = tour.duration ? pickLocalized(tour.duration, locale) : "";
  const includes = tour.includes ? pickLocalized(tour.includes, locale) : "";
  const excludes = tour.excludes ? pickLocalized(tour.excludes, locale) : "";
  const BackIcon = isAr ? ArrowRight : ArrowLeft;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: title,
    description: desc,
    provider: {
      "@type": "Hotel",
      name: "KEYLANY HOTEL ASWAN",
      telephone: "+201124809095",
    },
    offers: {
      "@type": "Offer",
      price: tour.price,
      priceCurrency: tour.currency,
    },
  };

  return (
    <div className="pt-8 pb-16 sm:pt-12 sm:pb-20 bg-sand-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container-hotel space-y-8">
        <div>
          <Link
            href="/tours"
            className="inline-flex items-center gap-2 rounded-xl border border-gold-300/70 bg-white px-4 py-2 text-sm font-semibold text-navy-900 shadow-sm hover:bg-gold-50"
          >
            <BackIcon className="h-4 w-4 text-gold-600" />
            {isAr ? "العودة إلى الرحلات والتنقلات" : "Back to Tours & Transfers"}
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="overflow-hidden bg-navy-900 pharaonic-gallery-frame">
              <img
                src={tour.imageUrl}
                alt={title}
                className="aspect-[16/9] w-full object-cover"
              />
            </div>

            <div className="space-y-3">
              <h1 className="font-serif text-3xl font-semibold text-navy-900 sm:text-4xl">
                {title}
              </h1>
              <p className="text-base leading-relaxed text-slate-600">{desc}</p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 rounded-2xl border border-gold-300/60 bg-white p-4 text-xs">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gold-600 shrink-0" />
                <div>
                  <div className="text-slate-500">{isAr ? "المدة / الانطلاق" : "Duration / Start"}</div>
                  <strong className="text-navy-900">
                    {duration || "—"} {tour.departureTime ? `· ${tour.departureTime}` : ""}
                  </strong>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-gold-600 shrink-0" />
                <div>
                  <div className="text-slate-500">{isAr ? "السعة المتاحة" : "Seats / Max"}</div>
                  <strong className="text-navy-900">
                    {tour.availableSeats ?? 12} / {tour.maxGuests ?? 12}
                  </strong>
                </div>
              </div>
              <div>
                <div className="text-slate-500">{isAr ? "السعر الأساسي" : "Standard Rate"}</div>
                <strong className="text-navy-900 text-sm">
                  {formatMoney(tour.price, tour.currency, locale)} (
                  {pickLocalized(tour.pricingUnit, locale)})
                </strong>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {includes && (
                <div className="card-hotel p-4 text-xs space-y-1.5">
                  <div className="font-bold text-emerald-800 flex items-center gap-1.5">
                    <Check className="h-4 w-4" />
                    {isAr ? "يشمله السعر" : "What Is Included"}
                  </div>
                  <p className="text-slate-600 leading-relaxed">{includes}</p>
                </div>
              )}
              {excludes && (
                <div className="card-hotel p-4 text-xs space-y-1.5">
                  <div className="font-bold text-terracotta-600 flex items-center gap-1.5">
                    <XCircle className="h-4 w-4" />
                    {isAr ? "لا يشمله السعر" : "Not Included"}
                  </div>
                  <p className="text-slate-600 leading-relaxed">{excludes}</p>
                </div>
              )}
            </div>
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
