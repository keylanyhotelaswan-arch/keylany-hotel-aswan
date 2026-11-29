import type { Locale } from "@/types/hotel";

export interface AllocatorTranslations {
  sectionEyebrow: string;
  sectionTitle: string;
  sectionSubtitle: string;
  capacitySummaryTitle: string;
  totalUnitsLabel: string;
  maxGuestsLabel: string;
  unitTypesLabel: string;
  availabilityStatusLabel: string;
  allAvailableBadge: string;
  partialAvailableBadge: string;
  unitsUnit: string;
  guestsUnit: string;
  roomKindBadge: string;
  suiteKindBadge: string;
  perUnitCapacity: string;
  availableUnitsCount: string;
  categoryTotalCapacity: string;
  bookOrInquire: string;
  whatsAppInquire: string;
  allocatorTitle: string;
  allocatorSubtitle: string;
  guestCountLabel: string;
  quickPresetsLabel: string;
  receptionModeToggle: string;
  receptionModeHint: string;
  resetAvailability: string;
  recommendedPlansTitle: string;
  planLabels: {
    optimal: string;
    standard_rooms: string;
    suites_first: string;
  };
  unitsUsedLabel: string;
  capacityProvidedLabel: string;
  unusedBedsLabel: string;
  exactFitBadge: string;
  requestThisPlanWhatsApp: string;
  proceedToBooking: string;
  errorExceedsMax: string;
  errorExceedsAvailable: string;
  errorInvalidGuests: string;
}

export const ALLOCATOR_I18N: Record<Locale, AllocatorTranslations> = {
  ar: {
    sectionEyebrow: "توزيع الوحدات ونظام إدارة التسكين",
    sectionTitle: "الغرف والأجنحة والطاقة الاستيعابية للفندق",
    sectionSubtitle:
      "توزيع معتمد لإجمالي 25 وحدة فندقية بطاقة استيعابية قصوى 69 فرداً، مع حاسبة تسكين ذكية لترشيح وتقسيم المجموعات والعائلات.",
    capacitySummaryTitle: "مؤشر الطاقة الاستيعابية الإجمالية",
    totalUnitsLabel: "إجمالي الوحدات",
    maxGuestsLabel: "الطاقة القصوى للنزلاء",
    unitTypesLabel: "فئات الإقامة",
    availabilityStatusLabel: "حالة التوافر الحالية",
    allAvailableBadge: "كامل الطاقة متاح (25 / 25)",
    partialAvailableBadge: "توافر مخصص للاستقبال",
    unitsUnit: "وحدة",
    guestsUnit: "فرد",
    roomKindBadge: "غرفة",
    suiteKindBadge: "سويت",
    perUnitCapacity: "سعة الوحدة",
    availableUnitsCount: "عدد الوحدات المتاحة",
    categoryTotalCapacity: "السعة الإجمالية للفئة",
    bookOrInquire: "احجز الآن",
    whatsAppInquire: "استفسار واتساب",
    allocatorTitle: "حاسبة ومُرشّح التسكين الذكي",
    allocatorSubtitle:
      "أدخل عدد الأفراد ليقترح النظام أفضل توزيع على الغرف والأجنحة المتاحة دون تجاوز حد الـ 25 وحدة أو الـ 69 فرداً.",
    guestCountLabel: "عدد الأفراد المطلوب تسكينهم (1 – 69)",
    quickPresetsLabel: "اختيار سريع:",
    receptionModeToggle: "وضع الاستقبال: تعديل الوحدات المتاحة حالياً",
    receptionModeHint:
      "يمكن لموظف الاستقبال تقليل عدد الوحدات المتاحة من أي فئة لمحاكاة التسكين الفعلي وقت الذروة.",
    resetAvailability: "إعادة ضبط الكل (25 وحدة)",
    recommendedPlansTitle: "خطط التسكين المقترحة",
    planLabels: {
      optimal: "الترشيح الأمثل (أقل عدد وحدات)",
      standard_rooms: "توزيع عبر الغرف القياسية",
      suites_first: "توزيع عبر الأجنحة العائلية",
    },
    unitsUsedLabel: "الوحدات المستخدمة",
    capacityProvidedLabel: "السعة الفعلية",
    unusedBedsLabel: "أسرّة إضافية شاغرة",
    exactFitBadge: "تطابق مثالي 100%",
    requestThisPlanWhatsApp: "إرسال خطة التسكين عبر واتساب",
    proceedToBooking: "متابعة طلب الحجز",
    errorExceedsMax:
      "عدد الأفراد يتجاوز الطاقة الاستيعابية القصوى لفندق الكيلاني (69 فرداً كحد أقصى عبر 25 وحدة).",
    errorExceedsAvailable:
      "عدد الأفراد المطلوب يتجاوز الطاقة المتاحة حالياً وفق تعديل الاستقبال.",
    errorInvalidGuests: "يرجى إدخال عدد صحيح للأفراد لا يقل عن 1.",
  },
  en: {
    sectionEyebrow: "Unit Distribution & Accommodation System",
    sectionTitle: "Rooms, Suites & Smart Guest Allocation",
    sectionSubtitle:
      "Verified inventory of 25 hotel units with a maximum capacity of 69 guests, paired with an intelligent group & family room allocator.",
    capacitySummaryTitle: "Hotel Capacity Summary",
    totalUnitsLabel: "Total Hotel Units",
    maxGuestsLabel: "Max Guest Capacity",
    unitTypesLabel: "Unit Categories",
    availabilityStatusLabel: "Live Availability Status",
    allAvailableBadge: "Full Capacity Available (25 / 25)",
    partialAvailableBadge: "Reception Custom Availability",
    unitsUnit: "units",
    guestsUnit: "guests",
    roomKindBadge: "Room",
    suiteKindBadge: "Suite",
    perUnitCapacity: "Unit Capacity",
    availableUnitsCount: "Units Available",
    categoryTotalCapacity: "Category Capacity",
    bookOrInquire: "Request Booking",
    whatsAppInquire: "WhatsApp Inquiry",
    allocatorTitle: "Smart Room Allocator",
    allocatorSubtitle:
      "Enter guest count so visitors or reception staff can instantly find optimal unit combinations within the 25-unit / 69-guest cap.",
    guestCountLabel: "Number of Guests to Accommodate (1 – 69)",
    quickPresetsLabel: "Quick presets:",
    receptionModeToggle: "Reception Mode: Adjust Available Units",
    receptionModeHint:
      "Front-desk staff can reduce currently available units per category to compute live peak-season allocations.",
    resetAvailability: "Reset All (25 Units)",
    recommendedPlansTitle: "Recommended Allocation Plans",
    planLabels: {
      optimal: "Optimal Allocation (Fewest Units)",
      standard_rooms: "Standard Rooms Split",
      suites_first: "Family Suites Option",
    },
    unitsUsedLabel: "Units Used",
    capacityProvidedLabel: "Total Beds",
    unusedBedsLabel: "Spare Capacity",
    exactFitBadge: "Exact Capacity Match",
    requestThisPlanWhatsApp: "Send Allocation via WhatsApp",
    proceedToBooking: "Proceed to Booking Form",
    errorExceedsMax:
      "Requested guests exceed Keylany Hotel Aswan's maximum property capacity (69 guests across 25 units).",
    errorExceedsAvailable:
      "Requested guests exceed the currently available capacity in Reception Mode.",
    errorInvalidGuests: "Please enter a valid guest count of at least 1.",
  },
  de: {
    sectionEyebrow: "Einheitenverteilung & Belegungssystem",
    sectionTitle: "Zimmer, Suiten & Intelligente Belegungsplanung",
    sectionSubtitle:
      "25 Hoteleinheiten mit maximal 69 Gästen sowie ein smarter Zuteilungsrechner für Gruppen und Familien.",
    capacitySummaryTitle: "Gesamtkapazität des Hotels",
    totalUnitsLabel: "Einheiten gesamt",
    maxGuestsLabel: "Max. Gästeanzahl",
    unitTypesLabel: "Kategorien",
    availabilityStatusLabel: "Verfügbarkeitsstatus",
    allAvailableBadge: "Volle Kapazität verfügbar (25 / 25)",
    partialAvailableBadge: "Angepasste Rezeptions-Verfügbarkeit",
    unitsUnit: "Einheiten",
    guestsUnit: "Gäste",
    roomKindBadge: "Zimmer",
    suiteKindBadge: "Suite",
    perUnitCapacity: "Kapazität je Einheit",
    availableUnitsCount: "Verfügbare Einheiten",
    categoryTotalCapacity: "Kategorie-Kapazität",
    bookOrInquire: "Anfragen",
    whatsAppInquire: "WhatsApp-Anfrage",
    allocatorTitle: "Smarter Zimmer-Konfigurator",
    allocatorSubtitle:
      "Geben Sie die Gästezahl ein, um passende Zimmerkombinationen innerhalb von 25 Einheiten / 69 Gästen zu erhalten.",
    guestCountLabel: "Anzahl der Gäste (1 – 69)",
    quickPresetsLabel: "Schnellwahl:",
    receptionModeToggle: "Rezeptionsmodus: Verfügbarkeit anpassen",
    receptionModeHint:
      "Mitarbeiter können belegte Einheiten abziehen, um Gruppen live zuzuteilen.",
    resetAvailability: "Zurücksetzen (25 Einheiten)",
    recommendedPlansTitle: "Empfohlene Belegungspläne",
    planLabels: {
      optimal: "Optimal (Wenigste Einheiten)",
      standard_rooms: "Aufteilung auf Standardzimmer",
      suites_first: "Familiensuiten-Option",
    },
    unitsUsedLabel: "Genutzte Einheiten",
    capacityProvidedLabel: "Gesamtbetten",
    unusedBedsLabel: "Freie Restplätze",
    exactFitBadge: "Exakte Passung",
    requestThisPlanWhatsApp: "Plan per WhatsApp senden",
    proceedToBooking: "Zur Buchungsanfrage",
    errorExceedsMax:
      "Die Gästezahl überschreitet die Gesamtkapazität (max. 69 Gäste in 25 Einheiten).",
    errorExceedsAvailable:
      "Die Gästezahl überschreitet die aktuell verfügbare Kapazität.",
    errorInvalidGuests: "Bitte mindestens 1 Gast eingeben.",
  },
  fr: {
    sectionEyebrow: "Répartition des unités & Attribution intelligente",
    sectionTitle: "Chambres, Suites & Gestion de Capacité",
    sectionSubtitle:
      "Inventaire officiel de 25 unités pour une capacité maximale de 69 personnes, avec répartiteur intelligent.",
    capacitySummaryTitle: "Résumé de la Capacité Hôtelière",
    totalUnitsLabel: "Total des unités",
    maxGuestsLabel: "Capacité maximale",
    unitTypesLabel: "Catégories",
    availabilityStatusLabel: "État de disponibilité",
    allAvailableBadge: "Capacité complète disponible (25 / 25)",
    partialAvailableBadge: "Disponibilité ajustée réception",
    unitsUnit: "unités",
    guestsUnit: "personnes",
    roomKindBadge: "Chambre",
    suiteKindBadge: "Suite",
    perUnitCapacity: "Capacité / unité",
    availableUnitsCount: "Unités disponibles",
    categoryTotalCapacity: "Capacité totale",
    bookOrInquire: "Demander",
    whatsAppInquire: "Demande WhatsApp",
    allocatorTitle: "Répartiteur Intelligent de Chambres",
    allocatorSubtitle:
      "Saisissez le nombre de voyageurs pour proposer la meilleure combinaison dans la limite de 25 unités et 69 personnes.",
    guestCountLabel: "Nombre de personnes à loger (1 – 69)",
    quickPresetsLabel: "Préréglages :",
    receptionModeToggle: "Mode Réception : Ajuster les unités disponibles",
    receptionModeHint:
      "Permet à la réception de simuler l'occupation en temps réel.",
    resetAvailability: "Réinitialiser (25 unités)",
    recommendedPlansTitle: "Propositions de répartition",
    planLabels: {
      optimal: "Optimal (Minimum d'unités)",
      standard_rooms: "Répartition en chambres standards",
      suites_first: "Option Suites Familiales",
    },
    unitsUsedLabel: "Unités utilisées",
    capacityProvidedLabel: "Capacité offerte",
    unusedBedsLabel: "Lits libres",
    exactFitBadge: "Correspondance exacte",
    requestThisPlanWhatsApp: "Envoyer via WhatsApp",
    proceedToBooking: "Continuer la demande",
    errorExceedsMax:
      "Le nombre de personnes dépasse la capacité maximale de l'hôtel (69 personnes / 25 unités).",
    errorExceedsAvailable:
      "Le nombre de personnes dépasse la capacité actuellement disponible.",
    errorInvalidGuests: "Veuillez saisir au moins 1 personne.",
  },
  zh: {
    sectionEyebrow: "房型分布与智能分房系统",
    sectionTitle: "客房、套房与智能住宿分配",
    sectionSubtitle:
      "酒店共计 25 间客房与套房，最大可接待 69 位宾客；内置智能分房工具助力快速规划家庭与团队住宿。",
    capacitySummaryTitle: "酒店总接待能力概览",
    totalUnitsLabel: "总客房数",
    maxGuestsLabel: "最大接待人数",
    unitTypesLabel: "房型类别",
    availabilityStatusLabel: "当前房态",
    allAvailableBadge: "全部满额可订 (25 / 25)",
    partialAvailableBadge: "前台实时余房模式",
    unitsUnit: "间",
    guestsUnit: "人",
    roomKindBadge: "客房",
    suiteKindBadge: "套房",
    perUnitCapacity: "单间容量",
    availableUnitsCount: "可订数量",
    categoryTotalCapacity: "该类总容量",
    bookOrInquire: "申请预订",
    whatsAppInquire: "WhatsApp 咨询",
    allocatorTitle: "智能分房计算器",
    allocatorSubtitle:
      "输入入住人数，系统在 25 间/69 人上限内自动推荐最优房型组合方案。",
    guestCountLabel: "需安排住宿的总人数 (1 – 69)",
    quickPresetsLabel: "快速选择：",
    receptionModeToggle: "前台模式：自定义各房型当前余房数",
    receptionModeHint:
      "前台工作人员可调减已占用房间，实时计算团队分房方案。",
    resetAvailability: "重置为全部可用 (25 间)",
    recommendedPlansTitle: "推荐分房方案",
    planLabels: {
      optimal: "最优方案（最少房间数）",
      standard_rooms: "标准客房组合方案",
      suites_first: "家庭套房优先方案",
    },
    unitsUsedLabel: "使用房间数",
    capacityProvidedLabel: "总床位数",
    unusedBedsLabel: "富余床位",
    exactFitBadge: "100% 精准匹配",
    requestThisPlanWhatsApp: "通过 WhatsApp 发送该方案",
    proceedToBooking: "前往预订表单",
    errorExceedsMax:
      "人数超出酒店最大接待上限（25 间房最多可住 69 人）。",
    errorExceedsAvailable: "人数超出当前设定余房的最大可接待人数。",
    errorInvalidGuests: "请输入至少 1 位入住宾客。",
  },
};
