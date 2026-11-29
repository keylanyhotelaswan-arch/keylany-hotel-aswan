import type { Metadata } from "next";
import { AccommodationSuiteSection } from "@/components/hotel/AccommodationSuiteSection";
import { RoomCatalogClient } from "@/components/hotel/RoomCatalogClient";
import { SectionHeading } from "@/components/ui/primitives";
import { getHotelProfile } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { listPricingSeasons } from "@/features/pricing/service";
import { listRooms } from "@/features/rooms/service";

export const metadata: Metadata = {
  title: "Rooms & Suites",
};

export const dynamic = "force-dynamic";

export default async function RoomsPage() {
  const [locale, rooms, seasons, profile] = await Promise.all([
    getServerLocale(),
    listRooms(true),
    listPricingSeasons(true),
    getHotelProfile(),
  ]);
  const t = getTranslations(locale);

  return (
    <div>
      <div className="section-padding">
        <div className="container-hotel space-y-10">
          <SectionHeading
            as="h1"
            eyebrow={t.brandName}
            title={t.rooms.title}
            subtitle={t.rooms.subtitle}
          />
          <RoomCatalogClient
            rooms={rooms}
            seasons={seasons}
            locale={locale}
            t={t}
          />
        </div>
      </div>

      <AccommodationSuiteSection
        locale={locale}
        whatsappNumber={profile.whatsappNumber}
      />
    </div>
  );
}
