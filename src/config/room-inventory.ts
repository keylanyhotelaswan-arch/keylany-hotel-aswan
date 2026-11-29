import type { LocalizedText } from "@/types/hotel";

export interface HotelUnitCategory {
  id: string;
  slug: string;
  dbRoomSlug: string;
  kind: "room" | "suite";
  unitCount: number;
  capacityPerUnit: number;
  totalCapacity: number;
  names: LocalizedText;
  bedSummary: LocalizedText;
  descriptions: LocalizedText;
  imageUrl: string;
}

export const HOTEL_TOTAL_UNITS = 25;
export const HOTEL_MAX_CAPACITY = 69;

export const HOTEL_UNIT_DISTRIBUTION: HotelUnitCategory[] = [
  {
    id: "unit_large",
    slug: "large-room",
    dbRoomSlug: "single-room",
    kind: "room",
    unitCount: 5,
    capacityPerUnit: 2,
    totalCapacity: 10,
    names: {
      ar: "غرفة لارج بد",
      en: "Large Bed Room",
      it: "Camera Letto Matrimoniale / Singola",
      es: "Habitación Cama Grande (Individual / Pareja)",
    },
    bedSummary: {
      ar: "فرد 1 أو زوجان · سرير لارج بد",
      en: "1 Guest or Married Couple · Large Bed",
      it: "1 Ospite o Coppia Sposata · Letto Matrimoniale",
      es: "1 Huésped o Pareja Casada · Cama Grande",
    },
    descriptions: {
      ar: "غرفة لارج بد مريحة تتسع لفرد واحد أو زوجين على سرير كبير، مع تكييف هواء وحمام خاص.",
      en: "Comfortable Large Bed room suitable for 1 guest or a married couple sharing one large bed, with A/C and private bathroom.",
      it: "Camera accogliente con letto matrimoniale per 1 ospite o una coppia sposata, con aria condizionata e bagno privato.",
      es: "Habitación cómoda con cama grande para 1 huésped o pareja casada, con aire acondicionado y baño privado.",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
  {
    id: "unit_double",
    slug: "double-room",
    dbRoomSlug: "double-room",
    kind: "room",
    unitCount: 9,
    capacityPerUnit: 2,
    totalCapacity: 18,
    names: {
      ar: "غرفة دبل",
      en: "Double Room",
      it: "Camera Doppia",
      es: "Habitación Doble",
    },
    bedSummary: {
      ar: "سعة فردين · 2 سرير",
      en: "2 Guests · Twin / Double Setup",
      it: "2 Ospiti · 2 Letti Singoli",
      es: "2 Huéspedes · 2 Camas Individuales",
    },
    descriptions: {
      ar: "غرفة دبل عملية وهادئة لفردين في قلب وسط البلد بأسوان مع واي فاي مجاني وتنظيف يومي.",
      en: "Practical, air-conditioned room for two guests in Downtown Aswan with free Wi-Fi and daily housekeeping.",
      it: "Camera climatizzata tranquilla per due ospiti nel centro di Assuan con Wi-Fi gratuito e pulizia giornaliera.",
      es: "Habitación tranquila con aire acondicionado para dos huéspedes en el centro de Asuán con Wi-Fi gratis y limpieza diaria.",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
  {
    id: "unit_triple",
    slug: "triple-room",
    dbRoomSlug: "triple-room",
    kind: "room",
    unitCount: 7,
    capacityPerUnit: 3,
    totalCapacity: 21,
    names: {
      ar: "غرفة تربل",
      en: "Triple Room",
      it: "Camera Tripla",
      es: "Habitación Triple",
    },
    bedSummary: {
      ar: "سعة 3 أفراد · 3 أسرة فردية",
      en: "3 Guests · 3 Single Beds",
      it: "3 Ospiti · 3 Letti Singoli",
      es: "3 Huéspedes · 3 Camas Individuales",
    },
    descriptions: {
      ar: "غرفة تربل مثالية للعائلات الصغيرة أو الأصدقاء تتسع لـ 3 أفراد مع حمام خاص وتكييف.",
      en: "Ideal for small families or friends, featuring three beds, air conditioning, and private bathroom.",
      it: "Ideale per piccole famiglie o amici, con tre letti singoli, aria condizionata e bagno privato.",
      es: "Ideal para pequeñas familias o amigos, con tres camas individuales, aire acondicionado y baño privado.",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
  {
    id: "unit_quadruple_suite",
    slug: "quadruple-suite",
    dbRoomSlug: "quadruple-room",
    kind: "suite",
    unitCount: 2,
    capacityPerUnit: 4,
    totalCapacity: 8,
    names: {
      ar: "سويت رباعي",
      en: "Quadruple Suite",
      it: "Suite Quadrupla",
      es: "Suite Cuádruple",
    },
    bedSummary: {
      ar: "سعة 4 أفراد · جناح عائلي",
      en: "4 Guests · Family Suite",
      it: "4 Ospiti · Suite Familiare",
      es: "4 Huéspedes · Suite Familiar",
    },
    descriptions: {
      ar: "سويت رباعي رحب يوفر الخصوصية والراحة لعائلة أو مجموعة من 4 أفراد مع حمام خاص.",
      en: "Generous four-person suite offering comfortable family accommodation and private bathroom.",
      it: "Spaziosa suite per 4 ospiti pensata per il comfort familiare con bagno privato e aria condizionata.",
      es: "Amplia suite para 4 huéspedes que ofrece comodidad familiar con baño privado y aire acondicionado.",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
  {
    id: "unit_quintuple_suite",
    slug: "quintuple-suite",
    dbRoomSlug: "five-person-family-suite",
    kind: "suite",
    unitCount: 1,
    capacityPerUnit: 5,
    totalCapacity: 5,
    names: {
      ar: "سويت خماسي",
      en: "Quintuple Suite",
      it: "Suite Quintupla",
      es: "Suite Quíntuple",
    },
    bedSummary: {
      ar: "سعة 5 أفراد · جناح عائلي",
      en: "5 Guests · 5-Person Suite",
      it: "5 Ospiti · Suite 5 Persone",
      es: "5 Huéspedes · Suite 5 Personas",
    },
    descriptions: {
      ar: "سويت خماسي واسع مخصص للعائلات حتى 5 أفراد مع توزيع مرن للأسرة ومنطقة جلوس.",
      en: "Spacious five-guest family suite with flexible bed arrangement and seating area.",
      it: "Ampia suite familiare per 5 ospiti con disposizione flessibile dei letti e zona soggiorno.",
      es: "Espaciosa suite familiar para 5 huéspedes con distribución flexible de camas y zona de estar.",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
  {
    id: "unit_septuple_suite",
    slug: "septuple-suite",
    dbRoomSlug: "seven-persons-suite",
    kind: "suite",
    unitCount: 1,
    capacityPerUnit: 7,
    totalCapacity: 7,
    names: {
      ar: "سويت عائلي سباعي",
      en: "Seven Persons Suite",
      it: "Suite Familiare 7 Persone",
      es: "Suite Familiar 7 Personas",
    },
    bedSummary: {
      ar: "سعة 7 أفراد · أكبر جناح بالفندق",
      en: "7 Guests · Flagship Group Suite",
      it: "7 Ospiti · Suite Ammiraglia per Gruppi",
      es: "7 Huéspedes · Suite Familiar Principal",
    },
    descriptions: {
      ar: "أكبر أجنحة فندق الكيلاني بسعة استيعابية تصل إلى 7 أفراد، مثالي للعائلات الكبيرة والمجموعات.",
      en: "Our largest flagship suite accommodating up to 7 guests together under one roof.",
      it: "La nostra suite più grande, ideale per famiglie numerose o gruppi fino a 7 persone sotto lo stesso tetto.",
      es: "Nuestra suite insignia más amplia para hasta 7 huéspedes, ideal para familias grandes y grupos.",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
];
