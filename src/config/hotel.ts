import type { HotelProfileSettings, Locale } from "@/types/hotel";

export const DEFAULT_HOTEL_PROFILE: HotelProfileSettings = {
  name: "KEYLANY HOTEL ASWAN",
  arabicName: "فندق الكيلاني – أسوان",
  phone: "+20 1124809095",
  whatsappNumber: "201124809095",
  whatsappUrl: "https://wa.me/201124809095",
  mapsUrl: "https://maps.app.goo.gl/xn8ffyFWcqvCG46H9",
  addressEn:
    "25 El Keylany Street (Al-Share' Al-Jadeed), opposite Al-Manahry Pharmacy, Downtown Aswan, Egypt.",
  addressAr:
    "25 شارع الكيلاني (الشارع الجديد)، أمام صيدلية المناهري، وسط البلد – أسوان، مصر.",
  checkIn: "1:00 PM",
  checkOut: "11:00 AM",
  email: "reservations@keylanyhotel.com",
  promotionActive: false,
  promotionBanner: {
    ar: "احجز إقامتك في أسوان مباشرة عبر الاستقبال والواتساب بأفضل سعر",
    en: "Book your Aswan stay directly with reception via WhatsApp at our best direct rate",
    it: "Prenota il tuo soggiorno ad Assuan direttamente con la reception su WhatsApp alla migliore tariffa",
    es: "Reserva tu estancia en Asuán directamente con recepción por WhatsApp al mejor precio",
  },
};

export const VERIFIED_FACILITY_KEYS = [
  "free_wifi",
  "air_conditioning",
  "private_bathroom",
  "reception_24h",
  "daily_housekeeping",
  "meals_drinks",
  "family_rooms",
  "central_location",
] as const;

export type VerifiedFacilityKey = (typeof VERIFIED_FACILITY_KEYS)[number];

export const LOCALE_LABELS: Record<
  Locale,
  { code: Locale; flag: string; nativeName: string; shortLabel: string; dir: "rtl" | "ltr" }
> = {
  ar: { code: "ar", flag: "🇪🇬", nativeName: "العربية", shortLabel: "AR", dir: "rtl" },
  en: { code: "en", flag: "🇬🇧", nativeName: "English", shortLabel: "EN", dir: "ltr" },
  it: { code: "it", flag: "🇮🇹", nativeName: "Italiano", shortLabel: "IT", dir: "ltr" },
  es: { code: "es", flag: "🇪🇸", nativeName: "Español", shortLabel: "ES", dir: "ltr" },
};
