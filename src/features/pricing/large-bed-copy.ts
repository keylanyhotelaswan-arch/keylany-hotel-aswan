import type { Locale, RoomType } from "@/types/hotel";

export function addDaysIso(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function computeStayNightsCount(arrival: string, departure: string): number {
  const [ay, am, ad] = arrival.split("-").map(Number);
  const [dy, dm, dd] = departure.split("-").map(Number);
  if (!ay || !am || !ad || !dy || !dm || !dd) return 1;
  const aUtc = Date.UTC(ay, am - 1, ad);
  const dUtc = Date.UTC(dy, dm - 1, dd);
  const diff = Math.round((dUtc - aUtc) / 86_400_000);
  return Math.max(1, diff);
}

export function resolveLargeBedDisplayPrices(params: {
  room: RoomType;
  doubleRoom?: RoomType | null;
  guestsCount: number;
}): {
  nightlyEgp: number;
  nightlyUsd: number;
  isLargeBed: boolean;
  appliedRule?: "large_bed_1_guest" | "large_bed_2_guests_double_rate";
} {
  const isLargeBed = Boolean(
    params.room.allowCoupleSharedBed ||
      params.room.id === "room_single" ||
      params.room.slug === "single-room"
  );
  if (!isLargeBed) {
    return {
      nightlyEgp: params.room.defaultPriceEgp,
      nightlyUsd: params.room.defaultPriceUsd,
      isLargeBed: false,
    };
  }
  if (params.guestsCount >= 2 && params.doubleRoom) {
    return {
      nightlyEgp: params.doubleRoom.defaultPriceEgp,
      nightlyUsd: params.doubleRoom.defaultPriceUsd,
      isLargeBed: true,
      appliedRule: "large_bed_2_guests_double_rate",
    };
  }
  return {
    nightlyEgp: 900,
    nightlyUsd: params.room.defaultPriceUsd,
    isLargeBed: true,
    appliedRule: "large_bed_1_guest",
  };
}

export interface LargeBedUiText {
  nightSingle: string;
  nightsPlural: string;
  totalLabel: string;
  perNightShort: string;
  guestSingle: string;
  guestsPlural: string;
  singleGuestRateApplied: string;
  doubleGuestRateApplied: string;
  dualRateCardHint: string;
  coupleOccupancyTag: string;
}

export const LARGE_BED_UI_COPY: Record<Locale, LargeBedUiText> = {
  ar: {
    nightSingle: "ليلة",
    nightsPlural: "ليالٍ",
    totalLabel: "الإجمالي",
    perNightShort: "لليلة",
    guestSingle: "فرد",
    guestsPlural: "أفراد",
    singleGuestRateApplied: "سعر الفرد الواحد (غرفة لارج بيد): 900 ج.م / ليلة",
    doubleGuestRateApplied: "سعر الغرفة الدبل مطبّق تلقائياً لحجز فردين في غرفة لارج بيد",
    dualRateCardHint: "1 فرد: 900 ج.م | فردين (زوجين): سعر الغرفة الدبل",
    coupleOccupancyTag: "متاح لفرد (900 ج.م) أو زوجين (بسعر الدبل)",
  },
  en: {
    nightSingle: "night",
    nightsPlural: "nights",
    totalLabel: "Total",
    perNightShort: "/ night",
    guestSingle: "guest",
    guestsPlural: "guests",
    singleGuestRateApplied: "Large Bed Room (1 Guest): 900 EGP / night",
    doubleGuestRateApplied: "Double Room rate applied automatically for 2 guests",
    dualRateCardHint: "1 Guest: 900 EGP | 2 Guests: Double Room Rate",
    coupleOccupancyTag: "1 Guest (900 EGP) or Married Couple (Double Rate)",
  },
  it: {
    nightSingle: "notte",
    nightsPlural: "notti",
    totalLabel: "Totale",
    perNightShort: "/ notte",
    guestSingle: "ospite",
    guestsPlural: "ospiti",
    singleGuestRateApplied: "Camera Large Bed (1 Ospite): 900 EGP / notte",
    doubleGuestRateApplied: "Tariffa Camera Doppia applicata automaticamente per 2 ospiti",
    dualRateCardHint: "1 Ospite: 900 EGP | 2 Ospiti: Tariffa Doppia",
    coupleOccupancyTag: "1 Ospite (900 EGP) o Coppia Sposata (Tariffa Doppia)",
  },
  es: {
    nightSingle: "noche",
    nightsPlural: "noches",
    totalLabel: "Total",
    perNightShort: "/ noche",
    guestSingle: "huésped",
    guestsPlural: "huéspedes",
    singleGuestRateApplied: "Cama Grande (1 Huésped): 900 EGP / noche",
    doubleGuestRateApplied: "Tarifa de Habitación Doble aplicada automáticamente para 2 huéspedes",
    dualRateCardHint: "1 Huésped: 900 EGP | 2 Huéspedes: Tarifa Doble",
    coupleOccupancyTag: "1 Huésped (900 EGP) o Matrimonio (Tarifa Doble)",
  },
  fr: {
    nightSingle: "nuit",
    nightsPlural: "nuits",
    totalLabel: "Total",
    perNightShort: "/ nuit",
    guestSingle: "pers.",
    guestsPlural: "pers.",
    singleGuestRateApplied: "Chambre Grand Lit (1 pers.) : 900 EGP / nuit",
    doubleGuestRateApplied: "Tarif Chambre Double appliqué automatiquement pour 2 personnes",
    dualRateCardHint: "1 Pers. : 900 EGP | 2 Pers. : Tarif Double",
    coupleOccupancyTag: "1 Pers. (900 EGP) ou Couple Marié (Tarif Double)",
  },
  de: {
    nightSingle: "Nacht",
    nightsPlural: "Nächte",
    totalLabel: "Gesamt",
    perNightShort: "/ Nacht",
    guestSingle: "Gast",
    guestsPlural: "Gäste",
    singleGuestRateApplied: "Large Bed (1 Gast): 900 EGP / Nacht",
    doubleGuestRateApplied: "Doppelzimmerpreis automatisch für 2 Gäste angewendet",
    dualRateCardHint: "1 Gast: 900 EGP | 2 Gäste: Doppelzimmerpreis",
    coupleOccupancyTag: "1 Gast (900 EGP) oder Ehepaar (Doppelpreis)",
  },
  ru: {
    nightSingle: "ночь",
    nightsPlural: "ночей",
    totalLabel: "Итого",
    perNightShort: "/ ночь",
    guestSingle: "гость",
    guestsPlural: "гостя",
    singleGuestRateApplied: "Номер Large Bed (1 гость): 900 EGP / ночь",
    doubleGuestRateApplied: "Для 2 гостей автоматически применён тариф Двухместного номера",
    dualRateCardHint: "1 гость: 900 EGP | 2 гостя: цена Двухместного",
    coupleOccupancyTag: "1 гость (900 EGP) или супруги (цена Двухместного)",
  },
  zh: {
    nightSingle: "晚",
    nightsPlural: "晚",
    totalLabel: "预估总计",
    perNightShort: "/ 晚",
    guestSingle: "位",
    guestsPlural: "位",
    singleGuestRateApplied: "大床房（1位宾客）：900 EGP / 晚",
    doubleGuestRateApplied: "2位宾客已自动适用标准双人间房价",
    dualRateCardHint: "1人：900 EGP | 2人：同双人间价",
    coupleOccupancyTag: "1位宾客 (900 EGP) 或夫妻同住 (双人间价)",
  },
  ja: {
    nightSingle: "泊",
    nightsPlural: "泊",
    totalLabel: "合計",
    perNightShort: "/ 泊",
    guestSingle: "名",
    guestsPlural: "名",
    singleGuestRateApplied: "ラージベッド（1名様）：900 EGP / 泊",
    doubleGuestRateApplied: "2名様利用のためダブルルーム料金を自動適用",
    dualRateCardHint: "1名様：900 EGP｜2名様：ダブルルーム料金",
    coupleOccupancyTag: "1名様 (900 EGP) またはご夫婦 (ダブル料金)",
  },
};

export function getLargeBedUiText(locale: Locale): LargeBedUiText {
  return LARGE_BED_UI_COPY[locale] ?? LARGE_BED_UI_COPY.en;
}
