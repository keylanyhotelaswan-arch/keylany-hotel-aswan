import {
  HOTEL_MAX_CAPACITY,
  HOTEL_TOTAL_UNITS,
  HOTEL_UNIT_DISTRIBUTION,
  type HotelUnitCategory,
} from "@/config/room-inventory";

export interface AllocationLine {
  category: HotelUnitCategory;
  unitsAssigned: number;
  capacityProvided: number;
}

export interface AllocationPlan {
  id: "optimal" | "standard_rooms" | "suites_first";
  lines: AllocationLine[];
  totalUnitsUsed: number;
  totalCapacityProvided: number;
  unusedBeds: number;
}

export interface AllocationResult {
  ok: boolean;
  guestsRequested: number;
  availableUnitsTotal: number;
  availableCapacityTotal: number;
  plans: AllocationPlan[];
  errorCode?:
    | "INVALID_GUEST_COUNT"
    | "EXCEEDS_HOTEL_MAX_CAPACITY"
    | "EXCEEDS_CURRENT_AVAILABILITY";
}

type DPState = {
  units: number;
  counts: number[];
};

function solveBoundedMinUnits(
  guests: number,
  categories: HotelUnitCategory[],
  availableCounts: number[],
  preferenceOrder: number[]
): AllocationPlan | null {
  const maxCap = categories.reduce(
    (sum, cat, idx) => sum + availableCounts[idx] * cat.capacityPerUnit,
    0
  );
  if (guests > maxCap) return null;

  // DP[c] = best way to reach exact capacity c (up to maxCap) minimizing units used
  const dp: Array<DPState | null> = new Array(maxCap + 1).fill(null);
  dp[0] = { units: 0, counts: new Array(categories.length).fill(0) };

  for (const idx of preferenceOrder) {
    const cap = categories[idx].capacityPerUnit;
    const maxQty = availableCounts[idx];
    for (let q = 0; q < maxQty; q++) {
      for (let c = maxCap - cap; c >= 0; c--) {
        const cur = dp[c];
        if (!cur) continue;
        const nextC = c + cap;
        const nextUnits = cur.units + 1;
        const existing = dp[nextC];
        if (!existing || nextUnits < existing.units) {
          const nextCounts = [...cur.counts];
          nextCounts[idx] += 1;
          dp[nextC] = { units: nextUnits, counts: nextCounts };
        }
      }
    }
  }

  // Pick minimum capacity >= guests that minimizes (unitsUsed, unusedBeds)
  let bestState: DPState | null = null;
  let bestCap = Infinity;
  for (let c = guests; c <= maxCap; c++) {
    const st = dp[c];
    if (!st) continue;
    if (
      !bestState ||
      st.units < bestState.units ||
      (st.units === bestState.units && c < bestCap)
    ) {
      bestState = st;
      bestCap = c;
    }
  }

  if (!bestState) return null;

  const lines: AllocationLine[] = [];
  bestState.counts.forEach((qty, idx) => {
    if (qty > 0) {
      lines.push({
        category: categories[idx],
        unitsAssigned: qty,
        capacityProvided: qty * categories[idx].capacityPerUnit,
      });
    }
  });

  return {
    id: "optimal",
    lines,
    totalUnitsUsed: bestState.units,
    totalCapacityProvided: bestCap,
    unusedBeds: bestCap - guests,
  };
}

function plansEqual(a: AllocationPlan, b: AllocationPlan): boolean {
  if (a.lines.length !== b.lines.length) return false;
  return a.lines.every(
    (line, idx) =>
      line.category.id === b.lines[idx].category.id &&
      line.unitsAssigned === b.lines[idx].unitsAssigned
  );
}

export function allocateRoomsForGuests(
  guestsCount: number,
  customAvailableById?: Record<string, number>
): AllocationResult {
  const categories = HOTEL_UNIT_DISTRIBUTION;
  const availableCounts = categories.map((cat) => {
    const raw = customAvailableById?.[cat.id];
    if (typeof raw === "number" && Number.isFinite(raw)) {
      return Math.max(0, Math.min(cat.unitCount, Math.floor(raw)));
    }
    return cat.unitCount;
  });

  const availableUnitsTotal = availableCounts.reduce((s, v) => s + v, 0);
  const availableCapacityTotal = availableCounts.reduce(
    (s, qty, idx) => s + qty * categories[idx].capacityPerUnit,
    0
  );

  if (!Number.isInteger(guestsCount) || guestsCount < 1) {
    return {
      ok: false,
      guestsRequested: guestsCount,
      availableUnitsTotal,
      availableCapacityTotal,
      plans: [],
      errorCode: "INVALID_GUEST_COUNT",
    };
  }

  if (guestsCount > HOTEL_MAX_CAPACITY) {
    return {
      ok: false,
      guestsRequested: guestsCount,
      availableUnitsTotal,
      availableCapacityTotal,
      plans: [],
      errorCode: "EXCEEDS_HOTEL_MAX_CAPACITY",
    };
  }

  if (guestsCount > availableCapacityTotal || availableUnitsTotal === 0) {
    return {
      ok: false,
      guestsRequested: guestsCount,
      availableUnitsTotal,
      availableCapacityTotal,
      plans: [],
      errorCode: "EXCEEDS_CURRENT_AVAILABILITY",
    };
  }

  const plans: AllocationPlan[] = [];

  // Plan 1: Optimal minimum units (preferring tightest fit, largest suites/triples first)
  const optimalOrder = [5, 4, 3, 2, 1, 0];
  const optimal = solveBoundedMinUnits(
    guestsCount,
    categories,
    availableCounts,
    optimalOrder
  );
  if (optimal) {
    plans.push({ ...optimal, id: "optimal" });
  }

  // Plan 2: Standard rooms only (Large, Double, Triple) if feasible and distinct
  const roomsOnlyCounts = availableCounts.map((qty, idx) =>
    categories[idx].kind === "room" ? qty : 0
  );
  const standardRoomsPlan = solveBoundedMinUnits(
    guestsCount,
    categories,
    roomsOnlyCounts,
    [2, 1, 0, 3, 4, 5]
  );
  if (
    standardRoomsPlan &&
    !plans.some((p) => plansEqual(p, standardRoomsPlan))
  ) {
    plans.push({ ...standardRoomsPlan, id: "standard_rooms" });
  }

  // Plan 3: Prefer suites / larger rooms when optimal used standard rooms
  const suitesCounts = availableCounts.map((qty, idx) =>
    categories[idx].kind === "suite" ? qty : 0
  );
  const suitesOnlyPlan = solveBoundedMinUnits(
    guestsCount,
    categories,
    suitesCounts,
    [5, 4, 3, 2, 1, 0]
  );
  if (suitesOnlyPlan && !plans.some((p) => plansEqual(p, suitesOnlyPlan))) {
    plans.push({ ...suitesOnlyPlan, id: "suites_first" });
  }

  // Safety guard: ensure plans never exceed HOTEL_TOTAL_UNITS
  const validPlans = plans.filter((p) => p.totalUnitsUsed <= HOTEL_TOTAL_UNITS);

  return {
    ok: validPlans.length > 0,
    guestsRequested: guestsCount,
    availableUnitsTotal,
    availableCapacityTotal,
    plans: validPlans,
  };
}
