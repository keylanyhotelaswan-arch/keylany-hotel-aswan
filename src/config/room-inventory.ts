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
      de: "Large-Bett-Zimmer",
      fr: "Chambre Grand Lit",
      zh: "大床房（单人或夫妻）",
    },
    bedSummary: {
      ar: "فرد 1 أو زوجان · سرير لارج بد",
      en: "1 Guest or Married Couple · Large Bed",
      de: "1 Gast oder Ehepaar · Großes Bett",
      fr: "1 Personne ou Couple · Grand Lit",
      zh: "1人或夫妻 · 大床",
    },
    descriptions: {
      ar: "غرفة لارج بد مريحة تتسع لفرد واحد أو زوجين على سرير كبير، مع تكييف هواء وحمام خاص.",
      en: "Comfortable Large Bed room suitable for 1 guest or a married couple sharing one large bed, with A/C and private bathroom.",
      de: "Komfortables Zimmer mit großem Bett für 1 Gast oder ein Ehepaar, mit Klimaanlage und eigenem Bad.",
      fr: "Chambre confortable avec grand lit pour 1 personne ou un couple marié, climatisation et salle de bain privée.",
      zh: "舒适大床房，适合单人或夫妻入住，配备空调与独立卫浴。",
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
      de: "Doppelzimmer",
      fr: "Chambre Double",
      zh: "标准双人间",
    },
    bedSummary: {
      ar: "سعة فردين · 2 سرير",
      en: "2 Guests · Twin / Double Setup",
      de: "2 Gäste · 2 Einzelbetten",
      fr: "2 Personnes · 2 Lits simples",
      zh: "可住2人 · 双床配置",
    },
    descriptions: {
      ar: "غرفة دبل عملية وهادئة لفردين في قلب وسط البلد بأسوان مع واي فاي مجاني وتنظيف يومي.",
      en: "Practical, air-conditioned room for two guests in Downtown Aswan with free Wi-Fi and daily housekeeping.",
      de: "Komfortables, klimatisiertes Zimmer für zwei Gäste im Zentrum von Assuan mit WLAN.",
      fr: "Chambre climatisée confortable pour deux personnes au centre d'Assouan avec Wi-Fi gratuit.",
      zh: "位于阿斯旺市中心的舒适双人空调房，配备免费 Wi-Fi 与每日清洁。",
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
      de: "Dreibettzimmer",
      fr: "Chambre Triple",
      zh: "三人间",
    },
    bedSummary: {
      ar: "سعة 3 أفراد · 3 أسرة فردية",
      en: "3 Guests · 3 Single Beds",
      de: "3 Gäste · 3 Einzelbetten",
      fr: "3 Personnes · 3 Lits simples",
      zh: "可住3人 · 3张单人床",
    },
    descriptions: {
      ar: "غرفة تربل مثالية للعائلات الصغيرة أو الأصدقاء تتسع لـ 3 أفراد مع حمام خاص وتكييف.",
      en: "Ideal for small families or friends, featuring three beds, air conditioning, and private bathroom.",
      de: "Ideal für kleine Familien oder Freunde mit drei Betten, Klimaanlage und eigenem Bad.",
      fr: "Idéale pour petites familles ou amis avec trois lits, climatisation et salle de bain privée.",
      zh: "适合小型家庭或朋友同行，配备三张单人床、空调和独立卫浴。",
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
      de: "Vierbett-Suite",
      fr: "Suite Quadruple",
      zh: "四人套房",
    },
    bedSummary: {
      ar: "سعة 4 أفراد · جناح عائلي",
      en: "4 Guests · Family Suite",
      de: "4 Gäste · Familiensuite",
      fr: "4 Personnes · Suite familiale",
      zh: "可住4人 · 家庭套房",
    },
    descriptions: {
      ar: "سويت رباعي رحب يوفر الخصوصية والراحة لعائلة أو مجموعة من 4 أفراد مع حمام خاص.",
      en: "Generous four-person suite offering comfortable family accommodation and private bathroom.",
      de: "Großzügige Suite für 4 Personen mit komfortabler Ausstattung und eigenem Bad.",
      fr: "Suite généreuse pour 4 personnes offrant confort familial et salle de bain privée.",
      zh: "宽敞的四人家庭套房，配备独立卫浴与舒适住宿空间。",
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
      de: "5-Personen-Suite",
      fr: "Suite Quintuple",
      zh: "五人套房",
    },
    bedSummary: {
      ar: "سعة 5 أفراد · جناح عائلي",
      en: "5 Guests · 5-Person Suite",
      de: "5 Gäste · Familiensuite",
      fr: "5 Personnes · Suite 5 pers.",
      zh: "可住5人 · 五人家庭套房",
    },
    descriptions: {
      ar: "سويت خماسي واسع مخصص للعائلات حتى 5 أفراد مع توزيع مرن للأسرة ومنطقة جلوس.",
      en: "Spacious five-guest family suite with flexible bed arrangement and seating area.",
      de: "Geräumige Suite für 5 Gäste mit flexibler Bettenaufteilung und Sitzbereich.",
      fr: "Grande suite familiale pour 5 personnes avec couchages modulables et coin salon.",
      zh: "宽敞的五人家庭套房，床位布局灵活并配有独立休息区。",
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
      de: "Sieben-Personen-Familiensuite",
      fr: "Suite Familiale 7 Personnes",
      zh: "七人家庭套房",
    },
    bedSummary: {
      ar: "سعة 7 أفراد · أكبر جناح بالفندق",
      en: "7 Guests · Flagship Group Suite",
      de: "7 Gäste · Größte Suite",
      fr: "7 Personnes · Grande suite groupe",
      zh: "可住7人 · 酒店旗舰大套房",
    },
    descriptions: {
      ar: "أكبر أجنحة فندق الكيلاني بسعة استيعابية تصل إلى 7 أفراد، مثالي للعائلات الكبيرة والمجموعات.",
      en: "Our largest flagship suite accommodating up to 7 guests together under one roof.",
      de: "Unsere größte Flaggschiff-Suite für bis zu 7 Gäste unter einem Dach.",
      fr: "Notre plus grande suite pouvant accueillir jusqu'à 7 personnes ensemble.",
      zh: "酒店最大规格的旗舰套房，最多可同时容纳 7 位亲友或团队宾客入住。",
    },
    imageUrl: "/images/rooms/room-placeholder.svg",
  },
];
