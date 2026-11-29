"use client";

import React, { useState } from "react";
import { X } from "lucide-react";
import { AuthenticHotelImage, ScrollReveal } from "@/components/ui/MotionPrimitives";
import {
  pickLocalized,
  type TranslationBundle,
} from "@/features/localization/dictionary";
import type { GalleryImage, Locale } from "@/types/hotel";

export function GalleryClient({
  images,
  locale,
  t,
}: {
  images: GalleryImage[];
  locale: Locale;
  t: TranslationBundle;
}) {
  const [filter, setFilter] = useState<string>("all");
  const [selected, setSelected] = useState<GalleryImage | null>(null);

  const categories = ["all", "hotel", "rooms", "gallery", "tours"] as const;
  const visible =
    filter === "all" ? images : images.filter((i) => i.category === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold uppercase tracking-wider transition ${
              filter === cat
                ? "bg-navy-900 text-white"
                : "border border-sand-200 bg-white text-navy-900 hover:bg-sand-50"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((img, idx) => {
          const title = pickLocalized(img.title, locale);
          return (
            <ScrollReveal key={img.id} delayMs={Math.min(idx * 40, 240)}>
              <button
                type="button"
                onClick={() => setSelected(img)}
                className="card-hotel group w-full overflow-hidden text-start hover:-translate-y-1 hover:border-gold-400 hover:shadow-elevated"
              >
                <div className="relative aspect-[16/10] w-full bg-sand-100 overflow-hidden">
                  <AuthenticHotelImage
                    src={img.imageUrl}
                    alt={pickLocalized(img.alt, locale, title)}
                    zoomOnHover
                  />
                  {img.isPlaceholder && (
                    <span className="absolute bottom-2.5 start-2.5 rounded-full bg-navy-900/80 px-2.5 py-1 text-[11px] font-medium text-gold-200">
                      {t.common.replaceablePlaceholder}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-600">
                    {img.category}
                  </span>
                  <p className="mt-1 text-sm font-semibold text-navy-900">
                    {title}
                  </p>
                </div>
              </button>
            </ScrollReveal>
          );
        })}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-modal-enter relative max-w-4xl w-full rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              aria-label="Close lightbox"
              className="absolute end-4 top-4 rounded-full bg-navy-900 p-2 text-white hover:bg-navy-800"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={selected.imageUrl}
              alt={pickLocalized(selected.alt, locale)}
              className="max-h-[75vh] w-full rounded-xl object-contain bg-sand-100"
            />
            <p className="mt-3 text-sm font-semibold text-navy-900">
              {pickLocalized(selected.title, locale)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
