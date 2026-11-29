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
  it: {
    sectionEyebrow: "Distribuzione Unità e Alloggi",
    sectionTitle: "Camere, Suite e Sistema di Assegnazione",
    sectionSubtitle:
      "Inventario certificato di 25 unità alberghiere con capacità massima di 69 ospiti e calcolatore intelligente per famiglie e gruppi.",
    capacitySummaryTitle: "Capacità Complessiva dell'Hotel",
    totalUnitsLabel: "Unità Totali",
    maxGuestsLabel: "Capacità Massima Ospiti",
    unitTypesLabel: "Categorie di Alloggio",
    availabilityStatusLabel: "Stato Disponibilità",
    allAvailableBadge: "Capacità Completa Disponibile (25 / 25)",
    partialAvailableBadge: "Disponibilità Personalizzata Reception",
    unitsUnit: "unità",
    guestsUnit: "ospiti",
    roomKindBadge: "Camera",
    suiteKindBadge: "Suite",
    perUnitCapacity: "Capacità per Unità",
    availableUnitsCount: "Unità Disponibili",
    categoryTotalCapacity: "Capacità Categoria",
    bookOrInquire: "Prenota Ora",
    whatsAppInquire: "Richiedi su WhatsApp",
    allocatorTitle: "Calcolatore Intelligente Camere",
    allocatorSubtitle:
      "Inserisci il numero di ospiti per trovare istantaneamente la combinazione ottimale entro il limite di 25 unità e 69 ospiti.",
    guestCountLabel: "Numero di Ospiti da Ospitare (1 – 69)",
    quickPresetsLabel: "Scelta rapida:",
    receptionModeToggle: "Modalità Reception: Regola Unità Disponibili",
    receptionModeHint:
      "Lo staff alla reception può ridurre le unità disponibili in alta stagione per calcolare combinazioni reali.",
    resetAvailability: "Ripristina Tutto (25 Unità)",
    recommendedPlansTitle: "Piani di Assegnazione Consigliati",
    planLabels: {
      optimal: "Soluzione Ottimale (Meno Unità)",
      standard_rooms: "Distribuzione Camere Standard",
      suites_first: "Opzione Suite Familiari",
    },
    unitsUsedLabel: "Unità Utilizzate",
    capacityProvidedLabel: "Posti Letto Totali",
    unusedBedsLabel: "Posti Extra Liberi",
    exactFitBadge: "Corrispondenza Perfetta 100%",
    requestThisPlanWhatsApp: "Invia Piano su WhatsApp",
    proceedToBooking: "Procedi alla Prenotazione",
    errorExceedsMax:
      "Il numero di ospiti supera la capacità massima del Keylany Hotel Aswan (69 ospiti in 25 unità).",
    errorExceedsAvailable:
      "Il numero di ospiti supera le unità attualmente disponibili.",
    errorInvalidGuests: "Inserisci un numero valido di ospiti (almeno 1).",
  },
  es: {
    sectionEyebrow: "Distribución de Unidades y Alojamiento",
    sectionTitle: "Habitaciones, Suites y Asignación Inteligente",
    sectionSubtitle:
      "Inventario verificado de 25 unidades hoteleras con capacidad máxima de 69 huéspedes y asignador inteligente para familias y grupos.",
    capacitySummaryTitle: "Resumen de Capacidad del Hotel",
    totalUnitsLabel: "Unidades Totales",
    maxGuestsLabel: "Capacidad Máxima",
    unitTypesLabel: "Categorías",
    availabilityStatusLabel: "Estado de Disponibilidad",
    allAvailableBadge: "Capacidad Completa Disponible (25 / 25)",
    partialAvailableBadge: "Disponibilidad Ajustada por Recepción",
    unitsUnit: "unidades",
    guestsUnit: "huéspedes",
    roomKindBadge: "Habitación",
    suiteKindBadge: "Suite",
    perUnitCapacity: "Capacidad por Unidad",
    availableUnitsCount: "Unidades Disponibles",
    categoryTotalCapacity: "Capacidad de Categoría",
    bookOrInquire: "Reservar Ahora",
    whatsAppInquire: "Consultar por WhatsApp",
    allocatorTitle: "Asignador Inteligente de Habitaciones",
    allocatorSubtitle:
      "Ingresa la cantidad de huéspedes para obtener al instante la mejor combinación dentro del límite de 25 unidades y 69 personas.",
    guestCountLabel: "Número de Huéspedes (1 – 69)",
    quickPresetsLabel: "Selección rápida:",
    receptionModeToggle: "Modo Recepción: Ajustar Unidades Disponibles",
    receptionModeHint:
      "El personal puede ajustar las unidades disponibles en temporada alta para calcular distribuciones reales.",
    resetAvailability: "Restablecer Todo (25 Unidades)",
    recommendedPlansTitle: "Planes Recomendados",
    planLabels: {
      optimal: "Asignación Óptima (Menos Unidades)",
      standard_rooms: "Reparto en Habitaciones Estándar",
      suites_first: "Opción Suites Familiares",
    },
    unitsUsedLabel: "Unidades Usadas",
    capacityProvidedLabel: "Camas Totales",
    unusedBedsLabel: "Camas Libres",
    exactFitBadge: "Ajuste Exacto 100%",
    requestThisPlanWhatsApp: "Enviar Plan por WhatsApp",
    proceedToBooking: "Ir al Formulario de Reserva",
    errorExceedsMax:
      "El número de huéspedes supera la capacidad máxima del hotel (69 huéspedes en 25 unidades).",
    errorExceedsAvailable:
      "El número de huéspedes supera la capacidad disponible actualmente.",
    errorInvalidGuests: "Ingresa un número válido de huéspedes (mínimo 1).",
  },
};
