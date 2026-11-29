import React from "react";
import { Building2, CheckCircle2, Layers, Users } from "lucide-react";
import { Badge } from "@/components/ui/primitives";
import type { AllocatorTranslations } from "@/features/rooms/allocator-i18n";
import {
  HOTEL_MAX_CAPACITY,
  HOTEL_TOTAL_UNITS,
  HOTEL_UNIT_DISTRIBUTION,
} from "@/config/room-inventory";

export function CapacitySummaryBar({
  text,
  availableUnits = HOTEL_TOTAL_UNITS,
  availableCapacity = HOTEL_MAX_CAPACITY,
  isCustomAvailability = false,
}: {
  text: AllocatorTranslations;
  availableUnits?: number;
  availableCapacity?: number;
  isCustomAvailability?: boolean;
}) {
  const occupancyPct = Math.round(
    (availableCapacity / HOTEL_MAX_CAPACITY) * 100
  );

  return (
    <div
      data-testid="capacity-summary"
      className="rounded-2xl border border-gold-400/35 bg-navy-900 p-6 text-white shadow-elevated"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <h3 className="font-serif text-xl font-semibold text-gold-200 sm:text-2xl">
          {text.capacitySummaryTitle}
        </h3>
        <Badge variant={isCustomAvailability ? "warning" : "gold"}>
          <CheckCircle2 className="me-1.5 h-3.5 w-3.5" />
          {isCustomAvailability
            ? `${availableUnits} / ${HOTEL_TOTAL_UNITS} ${text.unitsUnit}`
            : text.allAvailableBadge}
        </Badge>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-navy-800/70 p-4">
          <div className="flex items-center gap-2 text-xs text-sand-200/80">
            <Building2 className="h-4 w-4 text-gold-400" />
            <span>{text.totalUnitsLabel}</span>
          </div>
          <div
            data-testid="capacity-total-units"
            className="mt-2 text-2xl font-bold text-white"
          >
            {availableUnits}{" "}
            <span className="text-sm font-normal text-gold-300">
              / {HOTEL_TOTAL_UNITS} {text.unitsUnit}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-800/70 p-4">
          <div className="flex items-center gap-2 text-xs text-sand-200/80">
            <Users className="h-4 w-4 text-gold-400" />
            <span>{text.maxGuestsLabel}</span>
          </div>
          <div
            data-testid="capacity-max-guests"
            className="mt-2 text-2xl font-bold text-white"
          >
            {availableCapacity}{" "}
            <span className="text-sm font-normal text-gold-300">
              / {HOTEL_MAX_CAPACITY} {text.guestsUnit}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-800/70 p-4">
          <div className="flex items-center gap-2 text-xs text-sand-200/80">
            <Layers className="h-4 w-4 text-gold-400" />
            <span>{text.unitTypesLabel}</span>
          </div>
          <div className="mt-2 text-2xl font-bold text-white">
            {HOTEL_UNIT_DISTRIBUTION.length}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-navy-800/70 p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-xs text-sand-200/80">
            <span>{text.availabilityStatusLabel}</span>
            <span className="font-semibold text-gold-300">{occupancyPct}%</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-navy-950">
            <div
              className="h-full rounded-full bg-gold-500 transition-all duration-300"
              style={{ width: `${occupancyPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
