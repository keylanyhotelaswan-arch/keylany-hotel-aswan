"use client";

import React from "react";
import { useNationality } from "@/components/layout/NationalityContext";
import type { TranslationBundle } from "@/features/localization/dictionary";
import type { NationalityCategory } from "@/types/hotel";

/**
 * Compact segmented pill toggle for instant currency / nationality switching.
 */
export function NationalitySelector({
  t,
  compact = false,
}: {
  t: TranslationBundle;
  compact?: boolean;
}) {
  const { nationality, setNationality } = useNationality();

  const options: Array<{
    value: NationalityCategory;
    label: string;
    flag: string;
  }> = [
    {
      value: "egyptian",
      label: t.nationality.egyptian,
      flag: "🇪🇬",
    },
    {
      value: "international",
      label: t.nationality.international,
      flag: "🌍",
    },
  ];

  return (
    <div
      className={
        compact
          ? "flex flex-wrap items-center justify-between gap-2.5"
          : "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-300/60 bg-white px-4 py-3 shadow-card"
      }
    >
      {!compact && (
        <div className="space-y-0.5">
          <div className="text-xs font-bold uppercase tracking-wide text-navy-900">
            {t.nationality.promptTitle}
          </div>
          <p className="text-[11px] text-slate-500">
            {t.nationality.currencyNotice}
          </p>
        </div>
      )}

      <div
        role="group"
        aria-label={t.nationality.promptTitle}
        className="inline-flex w-full sm:w-auto items-center rounded-full border border-gold-300/70 bg-sand-100 p-1 gap-1"
      >
        {options.map((opt) => {
          const selected = nationality === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setNationality(opt.value)}
              data-testid={`nationality-${opt.value}`}
              aria-pressed={selected}
              className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                selected
                  ? "bg-navy-900 text-white shadow-sm ring-1 ring-gold-400/50"
                  : "text-navy-900/80 hover:bg-white/70 hover:text-navy-900"
              }`}
            >
              <span aria-hidden="true" className="text-sm leading-none">
                {opt.flag}
              </span>
              <span className="whitespace-nowrap">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
