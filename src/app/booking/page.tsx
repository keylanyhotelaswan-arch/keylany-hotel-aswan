import type { Metadata } from "next";
import { BookingFormClient } from "@/components/hotel/BookingFormClient";
import { SectionHeading } from "@/components/ui/primitives";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { listPricingSeasons } from "@/features/pricing/service";
import { listRooms } from "@/features/rooms/service";

export const metadata: Metadata = {
  title: "Book Now",
};

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{
    room?: string;
    arrival?: string;
    departure?: string;
    adults?: string;
  }>;
}) {
  const [locale, rooms, seasons, params] = await Promise.all([
    getServerLocale(),
    listRooms(true),
    listPricingSeasons(true),
    searchParams,
  ]);
  const t = getTranslations(locale);
  const parsedAdults = params.adults ? Number(params.adults) : undefined;

  return (
    <div className="section-padding bg-sand-50/60">
      <div className="container-hotel space-y-10">
        <SectionHeading
          as="h1"
          eyebrow={t.brandName}
          title={t.booking.title}
          subtitle={t.booking.subtitle}
        />

        <BookingFormClient
          rooms={rooms}
          seasons={seasons}
          locale={locale}
          t={t}
          initialRoomId={params.room}
          initialArrival={params.arrival}
          initialDeparture={params.departure}
          initialAdults={
            parsedAdults && Number.isFinite(parsedAdults) && parsedAdults >= 1
              ? Math.floor(parsedAdults)
              : undefined
          }
        />
      </div>
    </div>
  );
}
