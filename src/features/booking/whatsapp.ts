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

export function buildRoomInquiryWhatsAppUrl(params: {
  roomName: string;
  locale: string;
  priceEgp: number;
  priceUsd: number;
  arrivalDate?: string;
  departureDate?: string;
  phoneNumber?: string;
}): string {
  const isAr = params.locale === "ar";
  const datesLine =
    params.arrivalDate && params.departureDate
      ? isAr
        ? `\n- التواريخ: ${params.arrivalDate} إلى ${params.departureDate}`
        : `\n- Dates: ${params.arrivalDate} to ${params.departureDate}`
      : "";
  const msg = isAr
    ? `مرحباً فندق الكيلاني أسوان، أرغب في حجز:\n- الغرفة: ${params.roomName}${datesLine}\n- السعر المرجعي: ${params.priceEgp} EGP / $${params.priceUsd} USD`
    : `Hello Keylany Hotel Aswan, I would like to book:\n- Room: ${params.roomName}${datesLine}\n- Direct Rate: ${params.priceEgp} EGP / $${params.priceUsd} USD`;
  return buildWhatsAppUrl(msg, params.phoneNumber);
}
