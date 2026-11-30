import type { HotelProfileSettings, Locale } from "@/types/hotel";

export const OFFICIAL_BOOKING_COM_URL =
  "https://www.booking.com/hotel/eg/keylany-downtown-aswan.html";

export const OFFICIAL_SOCIAL_LINKS = {
  facebook: "https://www.facebook.com/profile.php?id=61585296539511",
  instagram: "https://www.instagram.com/keylanyhotel/",
  tiktok: "https://www.tiktok.com/@keylany.hotel.asw",
  bookingCom: OFFICIAL_BOOKING_COM_URL,
  whatsapp: "https://wa.me/201124809095",
} as const;

export const OFFICIAL_LANDLINE = "0972449300";
export const OFFICIAL_HOTEL_MAPS_URL = "https://maps.app.goo.gl/xn8ffyFWcqvCG46H9";
export const OFFICIAL_HOTEL_COORDS = {
  lat: 24.0888,
  lng: 32.8998,
} as const;

export const DEFAULT_HOTEL_PROFILE: HotelProfileSettings = {
  name: "KEYLANY HOTEL ASWAN",
  arabicName: "فندق الكيلاني – أسوان",
  phone: "+20 1124809095",
  landline: OFFICIAL_LANDLINE,
  whatsappNumber: "201124809095",
  whatsappUrl: OFFICIAL_SOCIAL_LINKS.whatsapp,
  facebookUrl: OFFICIAL_SOCIAL_LINKS.facebook,
  instagramUrl: OFFICIAL_SOCIAL_LINKS.instagram,
  tiktokUrl: OFFICIAL_SOCIAL_LINKS.tiktok,
  bookingComUrl: OFFICIAL_BOOKING_COM_URL,
  mapsUrl: OFFICIAL_HOTEL_MAPS_URL,
  latitude: OFFICIAL_HOTEL_COORDS.lat,
  longitude: OFFICIAL_HOTEL_COORDS.lng,
  addressEn:
    "25 El Keylany Street (Al-Share' Al-Jadeed), opposite Al-Manahry Pharmacy, Downtown Aswan, Egypt.",
  addressAr:
    "25 شارع الكيلاني (الشارع الجديد)، أمام صيدلية المناهري، وسط البلد – أسوان، مصر.",
  checkIn: "1:00 PM",
  checkOut: "11:00 AM",
  email: "reservations@keylanyhotel.com",
  promotionActive: false,
  promotionBanner: {
    ar: "احجز إقامتك في أسوان مباشرة عبر الواتساب أو Booking.com",
    en: "Book your Aswan stay directly via WhatsApp or Booking.com",
    it: "Prenota il tuo soggiorno ad Assuan direttamente su WhatsApp o Booking.com",
    es: "Reserva tu estancia en Asuán por WhatsApp o Booking.com",
    fr: "Réservez votre séjour à Assouan directement via WhatsApp ou Booking.com",
    de: "Buchen Sie Ihren Aufenthalt in Assuan direkt über WhatsApp oder Booking.com",
    ru: "Бронируйте проживание в Асуане напрямую через WhatsApp или Booking.com",
    zh: "通过 WhatsApp 或 Booking.com 直接预订您的阿斯旺住宿",
    ja: "WhatsApp または Booking.com から直接ご予約いただけます",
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
  fr: { code: "fr", flag: "🇫🇷", nativeName: "Français", shortLabel: "FR", dir: "ltr" },
  de: { code: "de", flag: "🇩🇪", nativeName: "Deutsch", shortLabel: "DE", dir: "ltr" },
  ru: { code: "ru", flag: "🇷🇺", nativeName: "Русский", shortLabel: "RU", dir: "ltr" },
  zh: { code: "zh", flag: "🇨🇳", nativeName: "中文", shortLabel: "ZH", dir: "ltr" },
  ja: { code: "ja", flag: "🇯🇵", nativeName: "日本語", shortLabel: "JA", dir: "ltr" },
};
