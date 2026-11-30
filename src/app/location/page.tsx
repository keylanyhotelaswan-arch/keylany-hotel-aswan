import type { Metadata } from "next";
import { LocationPortalSection } from "@/components/hotel/LocationPortalSection";
import { getHotelProfile } from "@/features/admin/content-service";
import { getLocationPortalCopy } from "@/features/attractions/location-i18n";
import { listAttractions } from "@/features/attractions/service";
import { getServerLocale } from "@/features/localization/server";
import { listTours } from "@/features/tours/service";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const copy = getLocationPortalCopy(locale);
  return {
    title: `${copy.sectionTitle} | Keylany Hotel Aswan`,
    description: copy.sectionSubtitle,
    alternates: { canonical: "/location" },
  };
}

export default async function LocationPage() {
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
