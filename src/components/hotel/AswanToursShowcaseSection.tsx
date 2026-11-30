import React from "react";
import Link from "next/link";
import { Clock, Compass, ExternalLink, MessageCircle } from "lucide-react";
import { AuthenticHotelImage, ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { formatMoney, pickLocalized } from "@/features/localization/dictionary";
import type { Locale, TourItem } from "@/types/hotel";

function getTourImage(tour: TourItem): string {
  if (tour.imageUrl && !tour.imageUrl.includes("placeholder")) {
    return tour.imageUrl;
  }
  const s = tour.slug.toLowerCase();
  if (s.includes("abu-simbel") || s.includes("simbel")) return "/images/attractions/abu-simbel-temples.webp";
  if (s.includes("philae") || s.includes("temple")) return "/images/attractions/philae-temple.webp";
  if (s.includes("dam") || s.includes("high")) return "/images/attractions/aswan-high-dam.webp";
  if (s.includes("felucca") || s.includes("nile") || s.includes("boat")) return "/images/attractions/nile-felucca-trips.webp";
  if (s.includes("nubian") || s.includes("village")) return "/images/attractions/nubian-village.webp";
  if (s.includes("airport")) return "/images/attractions/aswan-international-airport.webp";
  if (s.includes("station") || s.includes("train")) return "/images/attractions/aswan-railway-station.webp";
  if (s.includes("kalabsha")) return "/images/attractions/kalabsha-temple.webp";
  if (s.includes("museum")) return "/images/attractions/nubian-museum.webp";
  return "/images/attractions/philae-temple.webp";
}

export function AswanToursShowcaseSection({
  tours,
  locale,
  whatsappNumber,
}: {
  tours: TourItem[];
  locale: Locale;
  whatsappNumber: string;
}) {
  const isAr = locale === "ar";
  const sightseeingTours = tours
    .filter((t) => t.category === "sightseeing")
    .slice(0, 6);

  if (sightseeingTours.length === 0) return null;

  const eyebrow = isAr ? "رحلات وجولات أسوان" : "Aswan Tours & Excursions";
  const title = isAr
    ? "اكتشف سحر أسوان عبر رحلاتنا السياحية المنظمة"
    : "Discover the Magic of Aswan with Organized Tours";
  const subtitle = isAr
    ? "من معابد أبو سمبل وفيلة إلى جولات الفلوكة وقرى النوبة التراثية، استمتع برحلات خاصة وجماعية منظمة بأفضل الأسعار."
    : "From Abu Simbel and Philae temples to Nile Felucca sailing and authentic Nubian village walks, curated tours tailored for you.";

  return (
    <section
      id="tours"
      className="section-padding bg-sand-50 border-t border-sand-200"
    >
      <div className="container-hotel space-y-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <Link href="/tours" className="btn-outline shrink-0">
            {isAr ? "عرض جميع الرحلات والتنقلات" : "View All Tours & Transfers"}
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sightseeingTours.map((tour, idx) => {
            const tourTitle = pickLocalized(tour.titles, locale);
            const tourDesc = pickLocalized(tour.descriptions, locale);
            const tourDuration = tour.duration
              ? pickLocalized(tour.duration, locale)
              : null;
            const imgSrc = getTourImage(tour);

            const waMsg = isAr
              ? `مرحباً، أود الاستفسار وحجز: ${tourTitle} من فندق الكيلاني أسوان.`
              : `Hello, I would like to inquire about booking: ${tourTitle} with Keylany Hotel Aswan.`;
            const waHref = buildWhatsAppUrl(waMsg, whatsappNumber);

            return (
              <ScrollReveal key={tour.id} delayMs={Math.min(idx * 70, 300)}>
                <article className="card-hotel group h-full flex flex-col overflow-hidden hover:-translate-y-1 hover:border-gold-400 hover:shadow-elevated">
                  <div className="relative aspect-[16/10] bg-sand-100 overflow-hidden">
                    <AuthenticHotelImage
                      src={imgSrc}
                      alt={tourTitle}
                      width={800}
                      height={500}
                      zoomOnHover
                    />
                    <span className="absolute top-2.5 start-2.5 z-[2] inline-flex items-center gap-1.5 rounded-full bg-navy-900/90 px-3 py-1 text-[11px] font-bold text-gold-300 shadow-sm backdrop-blur-sm">
                      <Compass className="h-3.5 w-3.5 text-gold-400" />
                      <span>{isAr ? "جولة سياحية" : "Sightseeing"}</span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-serif text-xl font-bold text-navy-900">
                      {tourTitle}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-charcoal-700">
                      {tourDesc}
                    </p>

                    {tourDuration && (
                      <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-gold-800">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-gold-600" />
                        <span>{tourDuration}</span>
                      </div>
                    )}

                    <div className="mt-4 rounded-xl border border-gold-200 bg-gold-50/70 p-3 text-xs flex items-center justify-between">
                      <span className="font-semibold text-navy-900">
                        {isAr ? "السعر يبدأ من:" : "Starting from:"}
                      </span>
                      <div
                        className="font-extrabold text-navy-900"
                        dir="ltr"
                      >
                        {formatMoney(tour.price, tour.currency, locale)}
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-2">
                      <Link
                        href={`/tours/${tour.slug}`}
                        className="btn-outline !py-2 !text-xs text-center font-bold"
                      >
                        {isAr ? "التفاصيل" : "Details"}
                      </Link>
                      <a
                        href={waHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 shadow-sm"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>{isAr ? "احجز الآن" : "Book via WA"}</span>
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
  );
}
