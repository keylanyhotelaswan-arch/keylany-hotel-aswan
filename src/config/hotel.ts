import type { HotelProfileSettings, Locale } from "@/types/hotel";

export const DEFAULT_HOTEL_PROFILE: HotelProfileSettings = {
  name: "KEYLANY HOTEL ASWAN",
  arabicName: "فندق الكيلاني – أسوان",
  phone: "+20 1124809095",
  whatsappNumber: "201124809095",
  whatsappUrl: "https://wa.me/201124809095",
  mapsUrl: "https://maps.app.goo.gl/xn8ffyFWcqvCG46H9",
  addressEn:
    "25 El Keylany Street, New Street, next to El Keylany Shrine and opposite Dark Store, Downtown Aswan, Egypt.",
  addressAr:
    "25 شارع الكيلاني، الشارع الجديد، بجوار مقام الكيلاني، أمام دارك استور، وسط البلد، أسوان، مصر.",
  checkIn: "1:00 PM",
  checkOut: "11:00 AM",
  email: "reservations@keylanyhotel.com",
  promotionActive: false,
  promotionBanner: {
    ar: "احجز إقامتك الشتوية في أسوان مباشرة عبر الاستقبال والواتساب",
    en: "Request your Winter 2026–2027 Aswan stay directly with reception via WhatsApp",
    de: "Fragen Sie Ihren Winteraufenthalt 2026–2027 in Assuan direkt über WhatsApp an",
    fr: "Demandez votre séjour d'hiver 2026–2027 à Assouan directement via WhatsApp",
    zh: "通过 WhatsApp 直接向酒店前台咨询预订 2026–2027 冬季阿斯旺住宿",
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
  { code: Locale; nativeName: string; shortLabel: string; dir: "rtl" | "ltr" }
> = {
  ar: { code: "ar", nativeName: "العربية", shortLabel: "AR", dir: "rtl" },
  en: { code: "en", nativeName: "English", shortLabel: "EN", dir: "ltr" },
  de: { code: "de", nativeName: "Deutsch", shortLabel: "DE", dir: "ltr" },
  fr: { code: "fr", nativeName: "Français", shortLabel: "FR", dir: "ltr" },
  zh: { code: "zh", nativeName: "简体中文", shortLabel: "ZH", dir: "ltr" },
};
