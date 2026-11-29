"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import { CapacitySummaryBar } from "@/components/hotel/CapacitySummaryBar";
import { UnitDistributionGrid } from "@/components/hotel/UnitDistributionGrid";
import { Badge } from "@/components/ui/primitives";
import {
  HOTEL_MAX_CAPACITY,
  HOTEL_TOTAL_UNITS,
  HOTEL_UNIT_DISTRIBUTION,
} from "@/config/room-inventory";
import { buildWhatsAppUrl } from "@/features/booking/whatsapp";
import { pickLocalized } from "@/features/localization/dictionary";
import { allocateRoomsForGuests } from "@/features/rooms/allocator";
import type { AllocatorTranslations } from "@/features/rooms/allocator-i18n";
import type { Locale } from "@/types/hotel";

function buildDefaultAvailabilityMap(): Record<string, number> {
  const map: Record<string, number> = {};
  for (const unit of HOTEL_UNIT_DISTRIBUTION) {
    map[unit.id] = unit.unitCount;
  }
  return map;
}

export function SmartRoomAllocatorClient({
  locale,
  text,
  whatsappNumber,
  imageBySlug,
  showDistributionGrid = true,
}: {
  locale: Locale;
  text: AllocatorTranslations;
  whatsappNumber: string;
  imageBySlug?: Record<string, string>;
  showDistributionGrid?: boolean;
}) {
  const [guestsInput, setGuestsInput] = useState<string>("6");
  const [receptionMode, setReceptionMode] = useState<boolean>(false);
  const [availableById, setAvailableById] = useState<Record<string, number>>(
    buildDefaultAvailabilityMap
  );

  const parsedGuests = Number(guestsInput);
  const guestsCount = Number.isFinite(parsedGuests)
    ? Math.trunc(parsedGuests)
    : 0;

  const isCustomAvailability = HOTEL_UNIT_DISTRIBUTION.some(
    (u) => availableById[u.id] !== u.unitCount
  );

  const allocation = useMemo(
    () =>
      allocateRoomsForGuests(
        guestsCount,
        receptionMode ? availableById : undefined
      ),
    [guestsCount, receptionMode, availableById]
  );

  const presets = [2, 4, 7, 12, 20, 45, 69];

  function handleResetAvailability() {
    setAvailableById(buildDefaultAvailabilityMap());
  }

  return (
    <div className="space-y-10">
      <CapacitySummaryBar
        text={text}
        availableUnits={allocation.availableUnitsTotal}
        availableCapacity={allocation.availableCapacityTotal}
        isCustomAvailability={receptionMode && isCustomAvailability}
      />

      {/* Smart Room Allocator Card */}
      <div
        id="smart-allocator"
        className="card-hotel border-gold-300/60 bg-sand-50/70 p-6 sm:p-8 space-y-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold-700">
              <Calculator className="h-4 w-4" />
              <span>{text.allocatorTitle}</span>
            </div>
            <p className="max-w-2xl text-sm text-slate-600">
              {text.allocatorSubtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setReceptionMode((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition shrink-0 ${
              receptionMode
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-sand-300 bg-white text-navy-900 hover:bg-sand-100"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {text.receptionModeToggle}
          </button>
        </div>

        {/* Guest Input + Quick Presets */}
        <div className="grid gap-4 rounded-2xl border border-sand-200 bg-white p-5 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-4">
            <label
              htmlFor="allocator-guests-input"
              className="mb-1.5 block text-xs font-semibold text-navy-900"
            >
              {text.guestCountLabel}
            </label>
            <input
              id="allocator-guests-input"
              data-testid="allocator-guests-input"
              type="number"
              min={1}
              max={100}
              value={guestsInput}
              onChange={(e) => setGuestsInput(e.target.value)}
              className="input-hotel text-lg font-bold"
            />
          </div>

          <div className="lg:col-span-8 space-y-2">
            <span className="block text-xs font-medium text-slate-500">
              {text.quickPresetsLabel}
            </span>
            <div className="flex flex-wrap gap-2">
              {presets.map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setGuestsInput(String(num))}
                  className={`rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
                    guestsCount === num
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-sand-200 bg-sand-50 text-navy-900 hover:border-gold-400"
                  }`}
                >
                  {num} {text.guestsUnit}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Reception Live Availability Adjuster */}
        {receptionMode && (
          <div className="rounded-2xl border border-navy-900/15 bg-white p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600">{text.receptionModeHint}</p>
              <button
                type="button"
                onClick={handleResetAvailability}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sand-300 px-3 py-1.5 text-xs font-semibold text-navy-900 hover:bg-sand-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {text.resetAvailability}
              </button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {HOTEL_UNIT_DISTRIBUTION.map((unit) => (
                <div
                  key={unit.id}
                  className="flex items-center justify-between rounded-xl border border-sand-200 bg-sand-50 px-3.5 py-2.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-navy-900">
                      {pickLocalized(unit.names, locale)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {unit.capacityPerUnit} {text.guestsUnit} · max {unit.unitCount}
                    </div>
                  </div>
                  <input
                    type="number"
                    min={0}
                    max={unit.unitCount}
                    aria-label={pickLocalized(unit.names, locale)}
                    value={availableById[unit.id] ?? unit.unitCount}
                    onChange={(e) => {
                      const val = Math.max(
                        0,
                        Math.min(unit.unitCount, Number(e.target.value) || 0)
                      );
                      setAvailableById((prev) => ({
                        ...prev,
                        [unit.id]: val,
                      }));
                    }}
                    className="input-hotel !w-20 !py-1 text-center font-semibold"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Allocation Output */}
        {!allocation.ok ? (
          <div
            data-testid="allocator-error"
            className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
          >
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600 mt-0.5" />
            <div>
              {allocation.errorCode === "EXCEEDS_HOTEL_MAX_CAPACITY"
                ? text.errorExceedsMax
                : allocation.errorCode === "EXCEEDS_CURRENT_AVAILABILITY"
                  ? text.errorExceedsAvailable
                  : text.errorInvalidGuests}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-navy-900">
              {text.recommendedPlansTitle} ({guestsCount} {text.guestsUnit})
            </h3>

            <div className="grid gap-4 lg:grid-cols-2">
              {allocation.plans.map((plan) => {
                const planSummaryText = plan.lines
                  .map(
                    (line) =>
                      `${line.unitsAssigned} × ${pickLocalized(
                        line.category.names,
                        locale
                      )}`
                  )
                  .join(" + ");

                const whatsappMsg = [
                  "Hotel: KEYLANY HOTEL ASWAN",
                  `Guests: ${guestsCount}`,
                  `Allocation Plan (${plan.id}): ${plan.lines
                    .map(
                      (l) =>
                        `${l.unitsAssigned}x ${pickLocalized(
                          l.category.names,
                          "en"
                        )} (${l.capacityProvided} cap)`
                    )
                    .join(", ")}`,
                  `Total Units: ${plan.totalUnitsUsed} / ${HOTEL_TOTAL_UNITS}`,
                  `Total Bed Capacity: ${plan.totalCapacityProvided} / ${HOTEL_MAX_CAPACITY}`,
                  "",
                  "Please confirm availability for this group accommodation plan.",
                ].join("\n");

                return (
                  <div
                    key={plan.id}
                    data-testid={`allocation-plan-${plan.id}`}
                    className="rounded-2xl border border-sand-200 bg-white p-5 shadow-card space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-serif text-lg font-semibold text-navy-900">
                          {text.planLabels[plan.id]}
                        </span>
                        {plan.unusedBeds === 0 && (
                          <Badge variant="success">
                            <CheckCircle2 className="me-1 h-3 w-3" />
                            {text.exactFitBadge}
                          </Badge>
                        )}
                      </div>

                      <div className="text-xs font-semibold text-gold-700">
                        {planSummaryText}
                      </div>

                      <ul className="space-y-2">
                        {plan.lines.map((line) => (
                          <li
                            key={line.category.id}
                            className="flex items-center justify-between rounded-xl bg-sand-50 px-3.5 py-2 text-xs"
                          >
                            <span className="font-semibold text-navy-900">
                              {line.unitsAssigned} ×{" "}
                              {pickLocalized(line.category.names, locale)}
                            </span>
                            <span className="text-slate-600">
                              {line.capacityProvided} {text.guestsUnit}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-4 pt-2">
                      <div className="grid grid-cols-3 gap-2 border-t border-sand-200 pt-3 text-center text-xs">
                        <div>
                          <div className="text-slate-500">
                            {text.unitsUsedLabel}
                          </div>
                          <strong className="text-navy-900">
                            {plan.totalUnitsUsed} / {HOTEL_TOTAL_UNITS}
                          </strong>
                        </div>
                        <div>
                          <div className="text-slate-500">
                            {text.capacityProvidedLabel}
                          </div>
                          <strong className="text-navy-900">
                            {plan.totalCapacityProvided}
                          </strong>
                        </div>
                        <div>
                          <div className="text-slate-500">
                            {text.unusedBedsLabel}
                          </div>
                          <strong className="text-navy-900">
                            {plan.unusedBeds}
                          </strong>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <a
                          href={buildWhatsAppUrl(whatsappMsg, whatsappNumber)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-gold flex-1 !py-2 !text-xs text-center"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          {text.requestThisPlanWhatsApp}
                        </a>
                        <Link
                          href="/booking"
                          className="btn-outline !py-2 !px-3.5 !text-xs"
                        >
                          {text.proceedToBooking}
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 6 Unit Distribution Cards */}
      {showDistributionGrid && (
        <UnitDistributionGrid
          locale={locale}
          text={text}
          whatsappNumber={whatsappNumber}
          imageBySlug={imageBySlug}
          availableById={receptionMode ? availableById : undefined}
          onSelectCategory={(cat) => setGuestsInput(String(cat.capacityPerUnit))}
        />
      )}
    </div>
  );
}
