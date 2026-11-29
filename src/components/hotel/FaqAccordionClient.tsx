"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { pickLocalized } from "@/features/localization/dictionary";
import type { FaqItem, Locale } from "@/types/hotel";

export function FaqAccordionClient({
  faqs,
  locale,
}: {
  faqs: FaqItem[];
  locale: Locale;
}) {
  const [openId, setOpenId] = useState<string | null>(faqs[0]?.id ?? null);

  return (
    <div className="space-y-3 max-w-3xl">
      {faqs.map((faq) => {
        const isOpen = openId === faq.id;
        return (
          <div key={faq.id} className="card-hotel overflow-hidden">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : faq.id)}
              className="flex w-full items-center justify-between gap-4 px-6 py-4 text-start font-semibold text-navy-900 hover:bg-sand-50"
            >
              <span>{pickLocalized(faq.questions, locale)}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-gold-600 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-sand-200 px-6 py-4 text-sm leading-relaxed text-slate-600">
                {pickLocalized(faq.answers, locale)}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
