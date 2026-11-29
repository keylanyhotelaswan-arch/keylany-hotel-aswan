import type { Metadata } from "next";
import { GalleryClient } from "@/components/hotel/GalleryClient";
import { SectionHeading } from "@/components/ui/primitives";
import { listGalleryImages } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "Gallery",
};

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [locale, images] = await Promise.all([
    getServerLocale(),
    listGalleryImages(true),
  ]);
  const t = getTranslations(locale);

  return (
    <div className="section-padding">
      <div className="container-hotel space-y-10">
        <SectionHeading
          as="h1"
          eyebrow={t.brandName}
          title={t.nav.gallery}
          subtitle={t.hero.placeholderNotice}
        />
        <GalleryClient images={images} locale={locale} t={t} />
      </div>
    </div>
  );
}
