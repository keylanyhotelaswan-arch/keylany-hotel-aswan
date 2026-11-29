import type { Metadata } from "next";
import Link from "next/link";
import { Compass, MessageCircle } from "lucide-react";
import { TourAndTransferBooking } from "@/components/hotel/TourAndTransferBooking";
import { SectionHeading } from "@/components/ui/primitives";
import { getHotelProfile } from "@/features/admin/content-service";
import { buildWhatsAppUrl } from "@/features/booking/service";
import {
  formatMoney,
  pickLocalized,
} from "@/features/localization/dictionary";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { listTours } from "@/features/tours/service";

export const metadata: Metadata = {
  title: "Tours & Transportation",
};

export const dynamic = "force-dynamic";

export default async function ToursPage() {
  const [locale, tours, profile] = await Promise.all([
    getServerLocale(),
    listTours(true),
    getHotelProfile(),
  ]);
  const t = getTranslations(locale);

  const sightseeing = tours.filter((item) => item.category === "sightseeing");
  const transfers = tours.filter((item) => item.category === "transfer");

  function renderTourGrid(items: typeof tours) {
    return (
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {items.map((tour) => {
          const title = pickLocalized(tour.titles, locale);
          const desc = pickLocalized(tour.descriptions, locale);
          const note = pickLocalized(tour.notes, locale);
          const unit = pickLocalized(tour.pricingUnit, locale);
          const inquiryMsg = `Hello Keylany Hotel Aswan, I would like to inquire about:\nService: ${pickLocalized(tour.titles, "en")}\nListed Price: ${tour.price} ${tour.currency} (${pickLocalized(tour.pricingUnit, "en")})`;
          const waHref = buildWhatsAppUrl(inquiryMsg, profile.whatsappNumber);

          return (
            <article
              key={tour.id}
              className="card-hotel flex flex-col overflow-hidden"
            >
              <div className="relative aspect-[16/9] bg-navy-900">
                <img
                  src={tour.imageUrl}
                  alt={title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-1 flex-col p-6">
                <h3 className="font-serif text-xl font-semibold text-navy-900">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-slate-600">{desc}</p>
                {note && (
                  <p className="mt-3 rounded-lg bg-sand-50 px-3 py-2 text-xs text-slate-600">
                    {note}
                  </p>
                )}
                <div className="mt-auto pt-5 flex flex-wrap items-center justify-between gap-2 border-t border-sand-200 mt-5">
                  <div>
                    <div className="text-xl font-bold text-navy-900">
                      {formatMoney(tour.price, tour.currency, locale)}
                    </div>
                    <div className="text-xs text-slate-500">{unit}</div>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href={`/tours/${tour.slug}`}
                      className="btn-outline !px-3 !py-2 !text-xs"
                    >
                      {locale === "ar" ? "التفاصيل والحجز" : "Details & Book"}
                    </Link>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gold !px-3 !py-2 !text-xs"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      {t.tours.inquireWhatsApp}
                    </a>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    );
  }

  return (
    <div className="section-padding">
      <div className="container-hotel space-y-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            as="h1"
            eyebrow={t.brandName}
            title={t.tours.title}
            subtitle={t.tours.subtitle}
          />
          <div className="inline-flex items-center gap-2 rounded-xl border border-gold-200 bg-sand-50 px-4 py-2.5 text-xs font-medium text-navy-900">
            <Compass className="h-4 w-4 text-gold-600" />
            <span>{t.tours.catalogNote}</span>
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-navy-900 border-b border-sand-200 pb-3">
            {t.tours.sightseeingTitle}
          </h2>
          {renderTourGrid(sightseeing)}
        </section>

        <section className="space-y-6">
          <h2 className="font-serif text-2xl font-semibold text-navy-900 border-b border-sand-200 pb-3">
            {t.tours.transfersTitle}
          </h2>
          {renderTourGrid(transfers)}
          <div className="pt-4 max-w-3xl">
            <TourAndTransferBooking mode="transfer" locale={locale} />
          </div>
        </section>
      </div>
    </div>
  );
}
