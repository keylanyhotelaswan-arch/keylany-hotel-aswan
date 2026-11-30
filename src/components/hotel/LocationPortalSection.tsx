import React from "react";
import Link from "next/link";
import { Compass, MapPin, MessageCircle, Phone } from "lucide-react";
import { AswanAttractionsShowcase } from "@/components/hotel/AswanAttractionsShowcase";
import { GoogleMapsSpotlight } from "@/components/hotel/GoogleMapsSpotlight";
import { SectionHeading } from "@/components/ui/primitives";
import { OFFICIAL_LANDLINE } from "@/config/hotel";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import type {
  AswanAttraction,
  HotelProfileSettings,
  Locale,
  TourItem,
} from "@/types/hotel";

export function LocationPortalSection({
  locale,
  profile,
  attractions,
  tours,
  headingAs = "h2",
}: {
  locale: Locale;
  profile: HotelProfileSettings;
  attractions: AswanAttraction[];
  tours: TourItem[];
  headingAs?: "h1" | "h2";
}) {
  const copy = getLocationPortalCopy(locale);
  const landline = profile.landline || OFFICIAL_LANDLINE;

  return (
    <section
      id="location"
      className="section-padding bg-gradient-to-b from-white via-sand-50/70 to-white border-t border-sand-200 scroll-mt-20"
    >
      <div className="container-hotel space-y-12">
        <SectionHeading
          as={headingAs}
          align="center"
          eyebrow={profile.name}
          title={locale === "ar" ? "موقع مميز... يضع أجمل معالم أسوان بالقرب منك" : copy.sectionTitle}
          subtitle={locale === "ar" ? "استمتع بالإقامة في قلب أسوان، حيث يمكنك الوصول بسهولة إلى السوق السياحي وكورنيش النيل وأهم المعالم التاريخية والثقافية، لتعيش تجربة تجمع بين الراحة واكتشاف المدينة." : copy.sectionSubtitle}
        />

        {/* 1. Prominent Official Google Maps Spotlight */}
        <GoogleMapsSpotlight locale={locale} profile={profile} showMapEmbed />

        {/* 2. Nearby Distances + 15 Aswan Attractions Grid + Comprehensive Map */}
        <AswanAttractionsShowcase
          attractions={attractions}
          tours={tours}
          profile={profile}
          locale={locale}
        />

        {/* 3. Closing Booking & Excursions Call-to-Action */}
        <div
          data-testid="location-closing-cta"
          className="rounded-3xl border border-gold-400/70 bg-navy-900 p-7 sm:p-10 text-white shadow-elevated text-center space-y-5"
        >
          <div className="mx-auto max-w-3xl space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-navy-800 px-3.5 py-1 text-xs font-bold text-gold-300">
              <MapPin className="h-3.5 w-3.5" />
              <span>KEYLANY HOTEL ASWAN</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white">
              {copy.closingHeadline}
            </h3>
            <p className="text-sm sm:text-base font-semibold text-gold-300">
              {copy.closingSubheadline}
            </p>
            <p className="text-xs sm:text-sm text-sand-200/90 max-w-2xl mx-auto pt-1">
              {copy.closingNote}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/booking"
              className="btn-gold w-full sm:w-auto !px-7 !py-3.5 !text-sm sm:!text-base font-extrabold shadow-xl"
            >
              <span>{copy.bookStayBtn}</span>
            </Link>
            <Link
              href="/tours"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-gold-300/70 bg-white/10 px-6 py-3.5 text-sm sm:text-base font-bold text-white transition hover:bg-white/20"
            >
              <Compass className="h-4 w-4 text-gold-300 shrink-0" />
              <span>{copy.exploreTripsBtn}</span>
            </Link>
            <a
              href={profile.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span dir="ltr">01124809095</span>
            </a>
            <a
              href={`tel:${landline}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold-200 hover:underline px-2"
            >
              <Phone className="h-3.5 w-3.5" />
              <span dir="ltr">{landline}</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
