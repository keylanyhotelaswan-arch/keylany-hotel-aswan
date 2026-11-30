import type { Metadata } from "next";
import { LocationPortalSection } from "@/components/hotel/LocationPortalSection";
import { getHotelProfile } from "@/features/admin/content-service";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { listAttractions } from "@/features/attractions/service";
import { getServerLocale } from "@/features/localization/server";
import { listTours } from "@/features/tours/service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const locale = await getServerLocale();
  const copy = getLocationPortalCopy(locale);
  return {
    title: copy.attractionsHeading,
    description: copy.attractionsSubheading,
    alternates: {
      canonical: "/explore",
      languages: {
        "x-default": `${siteUrl}/explore`,
        ar: `${siteUrl}/explore`,
        en: `${siteUrl}/explore`,
        it: `${siteUrl}/explore`,
        es: `${siteUrl}/explore`,
        fr: `${siteUrl}/explore`,
        de: `${siteUrl}/explore`,
        ru: `${siteUrl}/explore`,
        zh: `${siteUrl}/explore`,
        ja: `${siteUrl}/explore`,
      },
    },
  };
}

export default async function ExploreAswanPage() {
  const [locale, profile, attractions, tours] = await Promise.all([
    getServerLocale(),
    getHotelProfile(),
    listAttractions({ activeOnly: true }),
    listTours(true),
  ]);

  return (
    <LocationPortalSection
      locale={locale}
      profile={profile}
      attractions={attractions}
      tours={tours}
      headingAs="h1"
    />
  );
}
