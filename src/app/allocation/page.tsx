import type { Metadata } from "next";
import { AccommodationSuiteSection } from "@/components/hotel/AccommodationSuiteSection";
import { getHotelProfile } from "@/features/admin/content-service";
import { getServerLocale } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "Unit Distribution & Smart Room Allocator",
};

export const dynamic = "force-dynamic";

export default async function AllocationPage() {
  const [locale, profile] = await Promise.all([
    getServerLocale(),
    getHotelProfile(),
  ]);

  return (
    <AccommodationSuiteSection
      locale={locale}
      whatsappNumber={profile.whatsappNumber}
      headingAs="h1"
    />
  );
}
