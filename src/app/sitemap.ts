import type { MetadataRoute } from "next";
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
    "/tours",
    "/services",
    "/location",
    "/contact",
    "/booking",
    "/faq",
  ];

  const [rooms, tours] = await Promise.all([
    listRooms(true).catch(() => []),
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
    ...tours.map((tour) => ({
      url: `${siteUrl}/tours/${tour.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images:
        tour.imageUrl && tour.imageUrl.startsWith("/") && !tour.imageUrl.includes("placeholder")
          ? [`${siteUrl}${tour.imageUrl}`]
          : undefined,
    })),
  ];
}
