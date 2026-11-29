import React from "react";
import Link from "next/link";
import { BedDouble, Building, MessageCircle, Users } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import {
  HOTEL_UNIT_DISTRIBUTION,
  type HotelUnitCategory,
} from "@/config/room-inventory";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { pickLocalized } from "@/features/localization/dictionary";
import type { AllocatorTranslations } from "@/features/rooms/allocator-i18n";
import type { Locale } from "@/types/hotel";

export function UnitDistributionGrid({
  locale,
  text,
  whatsappNumber,
  imageBySlug,
  availableById,
  onSelectCategory,
}: {
  locale: Locale;
  text: AllocatorTranslations;
  whatsappNumber: string;
  imageBySlug?: Record<string, string>;
  availableById?: Record<string, number>;
  onSelectCategory?: (category: HotelUnitCategory) => void;
}) {
  return (
    <div
      data-testid="unit-distribution-grid"
      className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {HOTEL_UNIT_DISTRIBUTION.map((unit) => {
        const title = pickLocalized(unit.names, locale);
        const desc = pickLocalized(unit.descriptions, locale);
        const bedInfo = pickLocalized(unit.bedSummary, locale);
        const availableCount =
          availableById && typeof availableById[unit.id] === "number"
            ? availableById[unit.id]
            : unit.unitCount;
        const categoryTotalGuests = availableCount * unit.capacityPerUnit;

        const inquiryMsg = `Hotel: KEYLANY HOTEL ASWAN\nUnit Category Inquiry: ${pickLocalized(
          unit.names,
          "en"
        )} (${pickLocalized(unit.names, "ar")})\nCapacity: ${
          unit.capacityPerUnit
        } guests per unit\nPlease let me know availability and nightly rates.`;
        const waHref = buildWhatsAppUrl(inquiryMsg, whatsappNumber);

        return (
          <article
            key={unit.id}
            data-testid={`unit-card-${unit.slug}`}
            className="card-hotel flex flex-col overflow-hidden hover:shadow-elevated"
          >
            <div className="relative aspect-[16/9] bg-sand-100 overflow-hidden">
              <img
                src={imageBySlug?.[unit.dbRoomSlug] || unit.imageUrl}
                alt={title}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-3 start-3">
                <Badge variant={unit.kind === "suite" ? "navy" : "gold"}>
                  {unit.kind === "suite"
                    ? text.suiteKindBadge
                    : text.roomKindBadge}
                </Badge>
              </div>
              <div className="absolute bottom-3 end-3 rounded-full bg-navy-900/90 px-3 py-1 text-xs font-semibold text-gold-200">
                {availableCount} / {unit.unitCount} {text.unitsUnit}
              </div>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <h3 className="font-serif text-2xl font-semibold text-navy-900">
                  {title}
                </h3>
                <span className="shrink-0 rounded-xl bg-sand-100 px-2.5 py-1 text-xs font-bold text-navy-900">
                  {unit.capacityPerUnit} {text.guestsUnit}
                </span>
              </div>

              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {desc}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl border border-sand-200 bg-sand-50 p-3 text-xs text-slate-700">
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-gold-600 shrink-0" />
                  <span>
                    {text.perUnitCapacity}:{" "}
                    <strong className="text-navy-900">
                      {unit.capacityPerUnit}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Building className="h-4 w-4 text-gold-600 shrink-0" />
                  <span>
                    {text.availableUnitsCount}:{" "}
                    <strong className="text-navy-900">{availableCount}</strong>
                  </span>
                </div>
                <div className="col-span-2 flex items-center justify-between border-t border-sand-200 pt-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-600">
                    <BedDouble className="h-4 w-4 text-gold-600 shrink-0" />
                    {bedInfo}
                  </span>
                  <strong className="text-navy-900">
                    {categoryTotalGuests} {text.guestsUnit}
                  </strong>
                </div>
              </div>

              <div className="mt-auto pt-5 flex gap-2.5">
                <Link
                  href={`/booking?room=${unit.dbRoomSlug}&guests=${unit.capacityPerUnit}`}
                  onClick={() => onSelectCategory?.(unit)}
                  className="btn-primary flex-1 !px-3 !py-2 !text-xs text-center"
                >
                  {text.bookOrInquire}
                </Link>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline !px-3 !py-2 !text-xs inline-flex items-center gap-1.5"
                >
                  <MessageCircle className="h-3.5 w-3.5 text-gold-600" />
                  {text.whatsAppInquire}
                </a>
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
