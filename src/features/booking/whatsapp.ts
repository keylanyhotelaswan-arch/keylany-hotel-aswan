import { DEFAULT_HOTEL_PROFILE } from "@/config/hotel";
import type { Currency, NationalityCategory } from "@/types/hotel";

export function buildBookingWhatsAppMessage(params: {
  referenceCode?: string;
  guestName: string;
  nationality: NationalityCategory;
  arrivalDate: string;
  departureDate: string;
  nights: number;
  adults: number;
  children: number;
  roomTypeName: string;
  roomsCount: number;
  averageNightlyRate: number;
  estimatedTotal: number;
  currency: Currency;
  coupleSharedBed?: boolean;
  notes?: string | null;
}): string {
  const nationalityLabel =
    params.nationality === "egyptian"
      ? "Egyptian Guest (EGP)"
      : "International Guest (USD)";

  const lines = [
    "Hotel: KEYLANY HOTEL ASWAN",
    params.referenceCode ? `Reference: ${params.referenceCode}` : null,
    `Guest name: ${params.guestName}`,
    `Nationality: ${nationalityLabel}`,
    `Arrival: ${params.arrivalDate}`,
    `Departure: ${params.departureDate}`,
    `Number of nights: ${params.nights}`,
    `Adults: ${params.adults}`,
    `Children: ${params.children}`,
    `Room type: ${params.roomTypeName}`,
    params.coupleSharedBed
      ? "Occupancy condition: Married couple sharing 1 bed (Single Room)"
      : null,
    `Number of rooms: ${params.roomsCount}`,
    `Price per night: ${params.averageNightlyRate} ${params.currency}`,
    `Estimated total: ${params.estimatedTotal} ${params.currency}`,
    `Currency: ${params.currency}`,
    params.notes ? `Notes: ${params.notes}` : null,
    "",
    "Please confirm room availability and booking conditions.",
  ].filter((x): x is string => x !== null);

  return lines.join("\n");
}

export function buildWhatsAppUrl(message: string, phoneNumber?: string): string {
  const digits = (phoneNumber || DEFAULT_HOTEL_PROFILE.whatsappNumber).replace(
    /[^\d]/g,
    ""
  );
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

const ROOM_WA_TEMPLATES: Record<
  string,
  { intro: string; room: string; dates: string; to: string; rate: string }
> = {
  ar: {
    intro: "مرحباً فندق الكيلاني أسوان، أرغب في حجز:",
    room: "الغرفة",
    dates: "التواريخ",
    to: "إلى",
    rate: "السعر المرجعي",
  },
  it: {
    intro: "Salve Keylany Hotel Aswan, vorrei prenotare:",
    room: "Camera",
    dates: "Date",
    to: "al",
    rate: "Tariffa diretta",
  },
  es: {
    intro: "Hola Keylany Hotel Aswan, me gustaría reservar:",
    room: "Habitación",
    dates: "Fechas",
    to: "al",
    rate: "Tarifa directa",
  },
  fr: {
    intro: "Bonjour Keylany Hotel Aswan, je souhaite réserver :",
    room: "Chambre",
    dates: "Dates",
    to: "au",
    rate: "Tarif direct",
  },
  de: {
    intro: "Hallo Keylany Hotel Aswan, ich möchte buchen:",
    room: "Zimmer",
    dates: "Daten",
    to: "bis",
    rate: "Direktpreis",
  },
  ru: {
    intro: "Здравствуйте, Keylany Hotel Aswan! Хочу забронировать:",
    room: "Номер",
    dates: "Даты",
    to: "по",
    rate: "Прямая цена",
  },
  zh: {
    intro: "您好 Keylany Hotel Aswan，我想预订以下房型：",
    room: "房型",
    dates: "日期",
    to: "至",
    rate: "直订参考价",
  },
  ja: {
    intro: "こんにちは Keylany Hotel Aswan 様。以下の客室を予約希望です：",
    room: "客室",
    dates: "日程",
    to: "〜",
    rate: "直接予約料金",
  },
  en: {
    intro: "Hello Keylany Hotel Aswan, I would like to book:",
    room: "Room",
    dates: "Dates",
    to: "to",
    rate: "Direct Rate",
  },
};

export function buildRoomInquiryWhatsAppUrl(params: {
  roomName: string;
  locale: string;
  priceEgp: number;
  priceUsd: number;
  arrivalDate?: string;
  departureDate?: string;
  phoneNumber?: string;
}): string {
  const tpl = ROOM_WA_TEMPLATES[params.locale] ?? ROOM_WA_TEMPLATES.en;
  const datesLine =
    params.arrivalDate && params.departureDate
      ? `\n- ${tpl.dates}: ${params.arrivalDate} ${tpl.to} ${params.departureDate}`
      : "";
  const msg = `${tpl.intro}\n- ${tpl.room}: ${params.roomName}${datesLine}\n- ${tpl.rate}: ${params.priceEgp} EGP / $${params.priceUsd} USD`;
  return buildWhatsAppUrl(msg, params.phoneNumber);
}
