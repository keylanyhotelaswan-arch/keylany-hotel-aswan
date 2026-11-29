import React from "react";
import { SmartRoomAllocatorClient } from "@/components/hotel/SmartRoomAllocatorClient";
import { SectionHeading } from "@/components/ui/primitives";
import { ALLOCATOR_I18N } from "@/features/rooms/allocator-i18n";
import { listRooms } from "@/features/rooms/service";
import type { Locale } from "@/types/hotel";

export async function AccommodationSuiteSection({
  locale,
  whatsappNumber,
  headingAs = "h2",
}: {
  locale: Locale;
  whatsappNumber: string;
  headingAs?: "h1" | "h2";
}) {
  const text = ALLOCATOR_I18N[locale] ?? ALLOCATOR_I18N.en;
  const rooms = await listRooms(true);
  const imageBySlug: Record<string, string> = {};
  for (const r of rooms) {
    if (r.images[0]?.imageUrl) {
      imageBySlug[r.slug] = r.images[0].imageUrl;
    }
  }

  return (
    <section
      id="rooms-allocator"
      className="section-padding bg-white border-t border-sand-200"
    >
      <div className="container-hotel space-y-10">
        <SectionHeading
          as={headingAs}
          eyebrow={text.sectionEyebrow}
          title={text.sectionTitle}
          subtitle={text.sectionSubtitle}
        />

        <SmartRoomAllocatorClient
          locale={locale}
          text={text}
          whatsappNumber={whatsappNumber}
          imageBySlug={imageBySlug}
          showDistributionGrid
        />
      </div>
    </section>
  );
}
