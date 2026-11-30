import type { MetadataRoute } from "next";
import { listAttractions } from "@/features/attractions/service";
import { listRooms } from "@/features/rooms/service";
import { listTours } from "@/features/tours/service";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const staticRoutes = [
    "",
    "/about",
    "/rooms",
    "/allocation",
    "/gallery",
    "/services",
    "/location",
    "/explore",
    "/tours",
    "/contact",
    "/booking",
    "/faq",
  ];

  const [rooms, attractions, tours] = await Promise.all([
    listRooms(true).catch(() => []),
    listAttractions({ activeOnly: true }).catch(() => []),
    listTours(true).catch(() => []),
  ]);
  const now = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: `${siteUrl}${route}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: route === "" ? 1.0 : 0.8,
    })),
    ...rooms.map((room) => ({
      url: `${siteUrl}/rooms/${room.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
      images: room.images
        .filter((img) => !img.isPlaceholder && img.imageUrl.startsWith("/"))
        .slice(0, 5)
        .map((img) => `${siteUrl}${img.imageUrl}`),
    })),
    ...attractions.map((attr) => ({
      url: `${siteUrl}/explore/${attr.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.75,
      images: attr.imageUrl.startsWith("/") ? [`${siteUrl}${attr.imageUrl}`] : undefined,
    })),
    ...tours.map((tour) => ({
      url: `${siteUrl}/tours/${tour.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
