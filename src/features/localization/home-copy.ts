import type { Locale } from "@/types/hotel";

export interface HomeCopyBundle {
  seoTitle: string;
  seoDesc: string;
  eyebrow: string;
  title: string;
  body: string;
  locationLabel: string;
  locationValue: string;
  unitsLabel: string;
  unitsValue: string;
  checkTimesLabel: string;
  stayPolicyLabel: string;
  stayRulesHighlight: string;
  locationPageLead: string;
  landlineLabel: string;
  mobileLabel: string;
  anchors: {
    about: string;
    rooms: string;
    policies: string;
    social: string;
    location: string;
  };
}

export const HOME_COPY: Record<Locale, HomeCopyBundle> = {
  ar: {
    seoTitle: "فندق الكيلاني أسوان | إقامة هادئة في قلب وسط البلد",
    seoDesc:
      "فندق الكيلاني أسوان يقدم 25 غرفة فندقية مكيفة بحمامات خاصة واستقبال 24 ساعة في الشارع الجديد أمام صيدلية المناهري بوسط أسوان.",
    eyebrow: "عن فندق الكيلاني أسوان",
    title: "ضيافة أصيلة وراحة فندقية في الشارع الجديد بأسوان",
    body: "يقع فندق الكيلاني – أسوان في قلب وسط البلد (الشارع الجديد – أمام صيدلية المناهري)، ويضم 25 وحدة فندقية متنوعة مكيّفة بحمامات خاصة، مع استقبال يعمل 24 ساعة وتنظيف يومي وسهولة الوصول لكورنيش النيل ومحطة القطار.",
    locationLabel: "العنوان المميز",
    locationValue: "الشارع الجديد – أمام صيدلية المناهري، وسط البلد، أسوان",
    unitsLabel: "الغرف والأجنحة",
    unitsValue: "25 غرفة وجناحاً (حتى 69 نزيلاً)",
    checkTimesLabel: "مواعيد الدخول والمغادرة",
    stayPolicyLabel: "نظام التسكين",
    stayRulesHighlight:
      "موعد الدخول (Check-in) الساعة 1:00 PM والمغادرة (Check-out) الساعة 11:00 AM، مع تأكيد الحجز مباشرة عبر الاستقبال أو Booking.com.",
    locationPageLead:
      "موقع مركزي في الشارع الجديد أمام صيدلية المناهري بوسط البلد، على بُعد خطوات من محطة قطار أسوان وكورنيش النيل.",
    landlineLabel: "الهاتف الأرضي",
    mobileLabel: "موبايل وواتساب",
    anchors: {
      about: "عن الفندق",
      rooms: "الغرف والأجنحة",
      policies: "نظام التسكين",
      social: "تواصل وأجواء الفندق",
      location: "الموقع",
    },
  },
  en: {
    seoTitle: "Keylany Hotel Aswan | Hotel in Aswan Downtown, Egypt",
    seoDesc:
      "Keylany Hotel Aswan offers 25 air-conditioned private rooms with 24-hour reception on Al-Share' Al-Jadeed opposite Al-Manahry Pharmacy in Downtown Aswan.",
    eyebrow: "About Keylany Hotel Aswan",
    title: "Authentic Aswan Hospitality on Al-Share' Al-Jadeed",
    body: "Ideally positioned on Al-Share' Al-Jadeed opposite Al-Manahry Pharmacy in Downtown Aswan, Keylany Hotel Aswan offers 25 clean, air-conditioned rooms and family suites with private bathrooms, 24-hour reception care, and effortless walking access to the Nile Corniche and Aswan Train Station.",
    locationLabel: "Prime Address",
    locationValue: "Al-Share' Al-Jadeed, opposite Al-Manahry Pharmacy, Downtown Aswan",
    unitsLabel: "Inventory",
    unitsValue: "25 Rooms & Suites (up to 69 guests)",
    checkTimesLabel: "Check-in & Check-out",
    stayPolicyLabel: "Stay Policies",
    stayRulesHighlight:
      "Standard check-in is at 1:00 PM and check-out is at 11:00 AM, with direct WhatsApp confirmation or Booking.com booking.",
    locationPageLead:
      "Central location on Al-Share' Al-Jadeed, opposite Al-Manahry Pharmacy in Downtown Aswan, steps from Aswan Train Station and the Nile Corniche.",
    landlineLabel: "Reception Landline",
    mobileLabel: "Mobile & WhatsApp",
    anchors: {
      about: "About Hotel",
      rooms: "Rooms & Suites",
      policies: "Stay Policies",
      social: "Social & Official",
      location: "Location",
    },
  },
  it: {
    seoTitle: "Keylany Hotel Aswan | Hotel nel Centro di Assuan, Egitto",
    seoDesc:
      "Keylany Hotel Aswan offre 25 camere climatizzate con bagno privato nel cuore di Assuan davanti alla Farmacia Al-Manahry.",
    eyebrow: "Chi Siamo · Keylany Hotel Aswan",
    title: "Ospitalità Autentica su Al-Share' Al-Jadeed ad Assuan",
    body: "Situato in posizione centrale su Al-Share' Al-Jadeed davanti alla Farmacia Al-Manahry nel cuore di Assuan, il Keylany Hotel Aswan offre 25 camere e suite familiari climatizzate con bagno privato, reception 24 ore su 24 e facile accesso al Nilo e alla stazione ferroviaria.",
    locationLabel: "Indirizzo Centrale",
    locationValue: "Al-Share' Al-Jadeed, davanti alla Farmacia Al-Manahry, Assuan",
    unitsLabel: "Camere e Suite",
    unitsValue: "25 Camere e Suite (fino a 69 ospiti)",
    checkTimesLabel: "Orari Check-in e Check-out",
    stayPolicyLabel: "Regole Soggiorno",
    stayRulesHighlight:
      "Check-in alle 1:00 PM e Check-out alle 11:00 AM, con conferma diretta su WhatsApp o Booking.com.",
    locationPageLead:
      "Posizione centrale su Al-Share' Al-Jadeed, davanti alla Farmacia Al-Manahry, a due passi dalla stazione di Assuan e dal Nilo.",
    landlineLabel: "Telefono Fisso",
    mobileLabel: "Cellulare & WhatsApp",
    anchors: {
      about: "Chi Siamo",
      rooms: "Camere e Suite",
      policies: "Regole Soggiorno",
      social: "Social & Canali",
      location: "Posizione",
    },
  },
  es: {
    seoTitle: "Keylany Hotel Aswan | Hotel en el Centro de Asuán, Egipto",
    seoDesc:
      "Keylany Hotel Aswan ofrece 25 habitaciones con aire acondicionado y baño privado en Al-Share' Al-Jadeed frente a la Farmacia Al-Manahry.",
    eyebrow: "Sobre Keylany Hotel Aswan",
    title: "Hospitalidad Auténtica en Al-Share' Al-Jadeed, Asuán",
    body: "Ubicado estratégicamente en Al-Share' Al-Jadeed frente a la Farmacia Al-Manahry en el centro de Asuán, Keylany Hotel Aswan ofrece 25 habitaciones y suites familiares climatizadas con baño privado, recepción 24 horas y acceso cercano al Nilo y a la estación de trenes.",
    locationLabel: "Dirección Central",
    locationValue: "Al-Share' Al-Jadeed, frente a la Farmacia Al-Manahry, Asuán",
    unitsLabel: "Unidades",
    unitsValue: "25 Habitaciones y Suites (hasta 69 huéspedes)",
    checkTimesLabel: "Horarios de Estancia",
    stayPolicyLabel: "Normas de Estancia",
    stayRulesHighlight:
      "Check-in a la 1:00 PM y Check-out a las 11:00 AM, con confirmación por WhatsApp o Booking.com.",
    locationPageLead:
      "Ubicación céntrica en Al-Share' Al-Jadeed, frente a la Farmacia Al-Manahry, a pasos de la estación de trenes y el Nilo.",
    landlineLabel: "Teléfono Fijo",
    mobileLabel: "Móvil y WhatsApp",
    anchors: {
      about: "Sobre el Hotel",
      rooms: "Habitaciones y Suites",
      policies: "Normas de Estancia",
      social: "Redes y Oficial",
      location: "Ubicación",
    },
  },
  fr: {
    seoTitle: "Keylany Hotel Aswan | Hôtel au Cœur d'Assouan, Égypte",
    seoDesc:
      "Keylany Hotel Aswan propose 25 chambres climatisées avec salle de bain privative et réception 24h/24 au centre d'Assouan.",
    eyebrow: "À propos • Keylany Hotel Aswan",
    title: "Hospitalité Authentique sur Al-Share' Al-Jadeed à Assouan",
    body: "Idéalement situé sur Al-Share' Al-Jadeed face à la Pharmacie Al-Manahry au cœur d'Assouan, le Keylany Hotel Aswan propose 25 chambres climatisées avec salle de bain privative, réception 24h/24 et accès rapide à la Corniche du Nil et à la gare.",
    locationLabel: "Adresse Centrale",
    locationValue: "Al-Share' Al-Jadeed, face à la Pharmacie Al-Manahry, Assouan",
    unitsLabel: "Capacité",
    unitsValue: "25 Chambres & Suites (jusqu'à 69 hôtes)",
    checkTimesLabel: "Arrivée & Départ",
    stayPolicyLabel: "Politique d'accueil",
    stayRulesHighlight:
      "Enregistrement à 1:00 PM et départ à 11:00 AM, avec réservation directe sur WhatsApp ou Booking.com.",
    locationPageLead:
      "Emplacement central sur Al-Share' Al-Jadeed face à la Pharmacie Al-Manahry, à quelques pas de la gare d'Assouan et du Nil.",
    landlineLabel: "Téléphone Fixe",
    mobileLabel: "Mobile & WhatsApp",
    anchors: {
      about: "À propos",
      rooms: "Chambres & Suites",
      policies: "Règles d'accueil",
      social: "Réseaux Officiels",
      location: "Emplacement",
    },
  },
  de: {
    seoTitle: "Keylany Hotel Aswan | Hotel im Zentrum von Assuan, Ägypten",
    seoDesc:
      "Keylany Hotel Aswan bietet 25 klimatisierte Zimmer mit eigenem Bad und 24h-Rezeption in der Innenstadt von Assuan.",
    eyebrow: "Über das Keylany Hotel Aswan",
    title: "Authentische Gastfreundschaft auf der Al-Share' Al-Jadeed in Assuan",
    body: "Zentral gelegen an der Al-Share' Al-Jadeed gegenüber der Al-Manahry Apotheke in Assuan bietet das Keylany Hotel Aswan 25 klimatisierte Zimmer und Familiensuiten mit eigenem Bad, 24h-Rezeption sowie kurzer Distanz zur Nil-Corniche und dem Bahnhof.",
    locationLabel: "Top-Adresse",
    locationValue: "Al-Share' Al-Jadeed, gegenüber Al-Manahry Apotheke, Assuan",
    unitsLabel: "Zimmerbestand",
    unitsValue: "25 Zimmer & Suiten (bis 69 Gäste)",
    checkTimesLabel: "Check-in & Check-out",
    stayPolicyLabel: "Check-in & Regeln",
    stayRulesHighlight:
      "Regulärer Check-in ab 1:00 PM und Check-out bis 11:00 AM, Direktbuchung per WhatsApp oder Booking.com.",
    locationPageLead:
      "Zentrale Lage in der Al-Share' Al-Jadeed gegenüber der Al-Manahry Apotheke, wenige Schritte vom Bahnhof Assuan und dem Nil.",
    landlineLabel: "Festnetz",
    mobileLabel: "Mobil & WhatsApp",
    anchors: {
      about: "Über uns",
      rooms: "Zimmer & Suiten",
      policies: "Check-in & Regeln",
      social: "Social Media",
      location: "Lage",
    },
  },
  ru: {
    seoTitle: "Keylany Hotel Aswan | Отель в Центре Асуана, Египет",
    seoDesc:
      "Keylany Hotel Aswan предлагает 25 номеров с кондиционером, отдельной ванной и круглосуточной стойкой регистрации в центре Асуана.",
    eyebrow: "Об отеле Keylany Hotel Aswan",
    title: "Искреннее Гостеприимство на Аль-Шаре Аль-Джадид в Асуане",
    body: "Отель Keylany Hotel Aswan удобно расположен на улице Аль-Шаре Аль-Джадид напротив аптеки Аль-Манахри в центре Асуана. К вашим услугам 25 номеров и семейных люксов с кондиционером, отдельной ванной и круглосуточным приёмом рядом с Нилом и вокзалом.",
    locationLabel: "Главный адрес",
    locationValue: "Аль-Шаре Аль-Джадид, напротив аптеки Аль-Манахри, центр Асуана",
    unitsLabel: "Номерной фонд",
    unitsValue: "25 номеров и люксов (до 69 гостей)",
    checkTimesLabel: "Заезд и Выезд",
    stayPolicyLabel: "Правила заселения",
    stayRulesHighlight:
      "Заезд с 1:00 PM и выезд до 11:00 AM, подтверждение напрямую в WhatsApp или на Booking.com.",
    locationPageLead:
      "Центральный адрес на улице Аль-Шаре Аль-Джадид, в нескольких шагах от вокзала Асуана и набережной Нила.",
    landlineLabel: "Городской телефон",
    mobileLabel: "Мобильный и WhatsApp",
    anchors: {
      about: "Об отеле",
      rooms: "Номера и люксы",
      policies: "Правила заезда",
      social: "Соцсети и Бронь",
      location: "Расположение",
    },
  },
  zh: {
    seoTitle: "Keylany Hotel Aswan | 埃及阿斯旺市中心酒店",
    seoDesc:
      "Keylany Hotel Aswan 位于阿斯旺新街市中心，提供 25 间带独立卫浴的空调客房及 24 小时前台服务。",
    eyebrow: "关于阿斯旺凯拉尼酒店",
    title: "阿斯旺新街核心地段的纯正埃及待客之道",
    body: "阿斯旺凯拉尼酒店坐落于市中心 Al-Share' Al-Jadeed（Al-Manahry 药房对面），拥有 25 间洁净舒适的空调客房与家庭套房，全室配备独立卫浴与 24 小时前台接待，步行可达尼罗河滨海大道与阿斯旺火车站。",
    locationLabel: "核心地址",
    locationValue: "Al-Share' Al-Jadeed，Al-Manahry 药房对面，阿斯旺市中心",
    unitsLabel: "客房数量",
    unitsValue: "25 间客房与套房（最多容纳 69 位宾客）",
    checkTimesLabel: "入住与退房",
    stayPolicyLabel: "入住政策",
    stayRulesHighlight:
      "标准入住时间为 1:00 PM，退房时间为 11:00 AM，支持 WhatsApp 与 Booking.com 官方直订。",
    locationPageLead:
      "坐落阿斯旺市中心新街，紧邻 Al-Manahry 药房，步行可至火车站与尼罗河滨海大道。",
    landlineLabel: "前台座机",
    mobileLabel: "手机与 WhatsApp",
    anchors: {
      about: "关于酒店",
      rooms: "客房与套房",
      policies: "入住政策",
      social: "官方频道",
      location: "位置交通",
    },
  },
  ja: {
    seoTitle: "Keylany Hotel Aswan | エジプト・アスワン中心部のホテル",
    seoDesc:
      "Keylany Hotel Aswan はアスワン中心部に位置し、専用バスルーム付きエアコン完備の全25室と24時間フロントを提供。",
    eyebrow: "Keylany Hotel Aswan について",
    title: "アスワン中心部アル・シャリア・アル・ジャディードの真心の宿",
    body: "アスワン中心部のアル・シャリア・アル・ジャディード（Al-Manahry 薬局向かい）に位置し、エアコンと専用バスルーム付きの清潔な全25室と24時間対応フロントを備え、ナイル川コーニッシュとアスワン駅へも徒歩圏内です。",
    locationLabel: "好立地アドレス",
    locationValue: "Al-Share' Al-Jadeed（Al-Manahry 薬局向かい・アスワン中心部）",
    unitsLabel: "客室規模",
    unitsValue: "全25室・スイート（最大69名収容）",
    checkTimesLabel: "チェックイン / アウト",
    stayPolicyLabel: "滞在規定",
    stayRulesHighlight:
      "チェックインは 1:00 PM、チェックアウトは 11:00 AM。WhatsApp または Booking.com から直接ご予約いただけます。",
    locationPageLead:
      "アスワン中心部の Al-Share' Al-Jadeed にあり、アスワン駅とナイル川コーニッシュからすぐの好立地です。",
    landlineLabel: "ホテル固定電話",
    mobileLabel: "携帯 & WhatsApp",
    anchors: {
      about: "ホテルについて",
      rooms: "客室・スイート",
      policies: "チェックイン規定",
      social: "公式SNS・予約",
      location: "アクセス",
    },
  },
};

export function getHomeCopy(locale: Locale): HomeCopyBundle {
  return HOME_COPY[locale] ?? HOME_COPY.en;
}
