import type {
  Currency,
  NationalityCategory,
  NightlyRateItem,
  PriceCalculationResult,
  PricingSeason,
  RoomType,
} from "@/types/hotel";

export class PricingValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PricingValidationError";
  }
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDate(dateStr: string): Date {
  if (!DATE_RE.test(dateStr)) {
    throw new PricingValidationError(`Invalid date format: ${dateStr}`);
  }
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    throw new PricingValidationError(`Invalid calendar date: ${dateStr}`);
  }
  return dt;
}

export function enumerateStayNights(
  arrivalDate: string,
  departureDate: string
): string[] {
  const start = parseIsoDate(arrivalDate);
  const end = parseIsoDate(departureDate);
  const diffDays = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  if (diffDays <= 0) {
    throw new PricingValidationError(
      "Departure date must be at least 1 night after arrival date"
    );
  }
  if (diffDays > 90) {
    throw new PricingValidationError("Stay cannot exceed 90 nights per request");
  }

  const nights: string[] = [];
  for (let i = 0; i < diffDays; i++) {
    const d = new Date(start.getTime() + i * 86_400_000);
    nights.push(d.toISOString().slice(0, 10));
  }
  return nights;
}

export function getCurrencyForNationality(
  nationality: NationalityCategory
): Currency {
  return nationality === "egyptian" ? "EGP" : "USD";
}

export const LARGE_BED_SINGLE_GUEST_EGP = 900;

export function isLargeBedRoom(room: Pick<RoomType, "id" | "slug" | "allowCoupleSharedBed">): boolean {
  return Boolean(room.allowCoupleSharedBed || room.id === "room_single" || room.slug === "single-room");
}

export function calculateStayPrice(params: {
  room: RoomType;
  doubleRoom?: RoomType | null;
  seasons: PricingSeason[];
  nationality: NationalityCategory;
  arrivalDate: string;
  departureDate: string;
  roomsCount: number;
  guestsCount?: number;
}): PriceCalculationResult {
  const {
    room,
    doubleRoom,
    seasons,
    nationality,
    arrivalDate,
    departureDate,
    roomsCount,
    guestsCount,
  } = params;

  if (!Number.isInteger(roomsCount) || roomsCount < 1 || roomsCount > 20) {
    throw new PricingValidationError("Rooms count must be between 1 and 20");
  }

  const currency = getCurrencyForNationality(nationality);
  const nights = enumerateStayNights(arrivalDate, departureDate);

  // Dynamic Large Bed Room pricing:
  // 1 guest/room -> 900 EGP/night (or room USD rate), 2 guests/room -> matched to Double Room price.
  const guestsPerRoom = guestsCount && roomsCount > 0 ? guestsCount / roomsCount : 1;
  const largeBedRoom = isLargeBedRoom(room);
  const useDoubleRate = Boolean(largeBedRoom && guestsPerRoom > 1 && doubleRoom);
  const effectivePricingRoom = useDoubleRate && doubleRoom ? doubleRoom : room;
  const pricingRuleApplied: PriceCalculationResult["pricingRuleApplied"] = largeBedRoom
    ? useDoubleRate
      ? "large_bed_2_guests_double_rate"
      : "large_bed_1_guest"
    : undefined;

  // Active seasons ordered by highest priority first, then narrowest date range
  const activeSeasons = seasons
    .filter((s) => s.isActive)
    .sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      const lenA =
        parseIsoDate(a.endDate).getTime() - parseIsoDate(a.startDate).getTime();
      const lenB =
        parseIsoDate(b.endDate).getTime() - parseIsoDate(b.startDate).getTime();
      return lenA - lenB;
    });

  const nightlyRates: NightlyRateItem[] = nights.map((nightDate) => {
    const matchedSeason = activeSeasons.find(
      (s) => nightDate >= s.startDate && nightDate <= s.endDate
    );

    if (matchedSeason) {
      if (pricingRuleApplied === "large_bed_1_guest" && currency === "EGP") {
        return {
          date: nightDate,
          seasonId: matchedSeason.id,
          seasonName: matchedSeason.name,
          unitPrice: LARGE_BED_SINGLE_GUEST_EGP,
          currency,
          source: "season",
        };
      }
      const seasonPrice = matchedSeason.prices.find(
        (p) => p.roomTypeId === effectivePricingRoom.id
      );
      if (!seasonPrice) {
        throw new PricingValidationError(
          `Missing seasonal price for room "${effectivePricingRoom.slug}" in season "${matchedSeason.name}" on ${nightDate}`
        );
      }
      const unitPrice =
        currency === "EGP" ? seasonPrice.priceEgp : seasonPrice.priceUsd;
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new PricingValidationError(
          `Invalid ${currency} rate configured for "${matchedSeason.name}" on ${nightDate}`
        );
      }
      return {
        date: nightDate,
        seasonId: matchedSeason.id,
        seasonName: matchedSeason.name,
        unitPrice,
        currency,
        source: "season",
      };
    }

    const rawDefaultPrice =
      currency === "EGP"
        ? effectivePricingRoom.defaultPriceEgp
        : effectivePricingRoom.defaultPriceUsd;
    const defaultPrice =
      pricingRuleApplied === "large_bed_1_guest" && currency === "EGP"
        ? LARGE_BED_SINGLE_GUEST_EGP
        : rawDefaultPrice;
    if (!Number.isFinite(defaultPrice) || defaultPrice <= 0) {
      throw new PricingValidationError(
        `Missing default ${currency} rate for room "${effectivePricingRoom.slug}"`
      );
    }

    return {
      date: nightDate,
      seasonId: null,
      seasonName: "Default Standard Rate",
      unitPrice: defaultPrice,
      currency,
      source: "default",
    };
  });

  const subtotalPerRoom = Number(
    nightlyRates.reduce((sum, item) => sum + item.unitPrice, 0).toFixed(2)
  );
  const averageNightlyRate = Number(
    (subtotalPerRoom / nightlyRates.length).toFixed(2)
  );
  let estimatedTotal = Number((subtotalPerRoom * roomsCount).toFixed(2));

  // Optional group discount if configured on the room category
  const discountPct = Number(room.groupDiscountPct ?? 0);
  if (
    discountPct > 0 &&
    discountPct <= 50 &&
    (roomsCount >= 3 || (guestsCount ?? 0) >= 6)
  ) {
    estimatedTotal = Number(
      (estimatedTotal * (1 - discountPct / 100)).toFixed(2)
    );
  }

  return {
    roomTypeId: room.id,
    nationality,
    currency,
    arrivalDate,
    departureDate,
    nights: nightlyRates.length,
    roomsCount,
    nightlyRates,
    averageNightlyRate,
    subtotalPerRoom,
    estimatedTotal,
    pricingRuleApplied,
  };
}
