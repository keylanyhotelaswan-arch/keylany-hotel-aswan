import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoomDetailClient } from "@/components/hotel/RoomDetailClient";
import { getSeoOverride } from "@/features/admin/seo-service";
import { pickLocalized } from "@/features/localization/dictionary";
import { getServerLocale, getTranslations } from "@/features/localization/server";
import { listPricingSeasons } from "@/features/pricing/service";
import { getRoomBySlug } from "@/features/rooms/service";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [locale, room, seo] = await Promise.all([
    getServerLocale(),
    getRoomBySlug(slug),
    getSeoOverride(`/rooms/${slug}`).catch(() => null),
  ]);
  if (!room) return { title: "Room Not Found" };
  const title = (seo && pickLocalized(seo.title, locale)) || pickLocalized(room.names, locale);
  const description =
    (seo && pickLocalized(seo.description, locale)) ||
    pickLocalized(room.shortDescriptions, locale);
  const kwRaw = seo ? pickLocalized(seo.keywords, locale) : "";
  return {
    title,
    description,
    keywords: kwRaw ? kwRaw.split(",").map((s) => s.trim()).filter(Boolean) : undefined,
    robots: seo && !seo.robotsIndex ? { index: false, follow: false } : undefined,
    alternates: { canonical: seo?.canonicalUrl || `/rooms/${slug}` },
  };
}

export default async function RoomDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [locale, room, seasons] = await Promise.all([
    getServerLocale(),
    getRoomBySlug(slug),
    listPricingSeasons(true),
  ]);

  if (!room || !room.isActive) {
    notFound();
  }

  const t = getTranslations(locale);
  const roomJsonLd = {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    name: pickLocalized(room.names, locale),
    description: pickLocalized(room.descriptions, locale),
    occupancy: {
      "@type": "QuantitativeValue",
      maxValue: room.maxOccupancy,
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "USD",
      price: room.defaultPriceUsd,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="pt-8 pb-16 sm:pt-12 sm:pb-20 bg-sand-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(roomJsonLd) }}
      />
      <div className="container-hotel">
        <RoomDetailClient
          room={room}
          seasons={seasons}
          locale={locale}
          t={t}
        />
      </div>
    </div>
  );
}
