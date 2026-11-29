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
  const hasDates = Boolean(params.arrivalDate && params.departureDate);
  let msg = "";
  if (params.locale === "ar") {
    const dates = hasDates ? `\n- التواريخ: ${params.arrivalDate} إلى ${params.departureDate}` : "";
    msg = `مرحباً فندق الكيلاني أسوان، أرغب في حجز:\n- الغرفة: ${params.roomName}${dates}\n- السعر المرجعي: ${params.priceEgp} EGP / $${params.priceUsd} USD`;
  } else if (params.locale === "it") {
    const dates = hasDates ? `\n- Date: ${params.arrivalDate} al ${params.departureDate}` : "";
    msg = `Salve Keylany Hotel Aswan, vorrei prenotare:\n- Camera: ${params.roomName}${dates}\n- Tariffa diretta: ${params.priceEgp} EGP / $${params.priceUsd} USD`;
  } else if (params.locale === "es") {
    const dates = hasDates ? `\n- Fechas: ${params.arrivalDate} al ${params.departureDate}` : "";
    msg = `Hola Keylany Hotel Aswan, me gustaría reservar:\n- Habitación: ${params.roomName}${dates}\n- Tarifa directa: ${params.priceEgp} EGP / $${params.priceUsd} USD`;
  } else {
    const dates = hasDates ? `\n- Dates: ${params.arrivalDate} to ${params.departureDate}` : "";
    msg = `Hello Keylany Hotel Aswan, I would like to book:\n- Room: ${params.roomName}${dates}\n- Direct Rate: ${params.priceEgp} EGP / $${params.priceUsd} USD`;
  }
  return buildWhatsAppUrl(msg, params.phoneNumber);
}
