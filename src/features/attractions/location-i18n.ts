import type { AttractionCategory, Locale } from "@/types/hotel";

export interface LocationPortalCopy {
  sectionTitle: string;
  sectionSubtitle: string;
  mapsSpotlightHeading: string;
  mapsSpotlightCtaAr: string;
  mapsSpotlightCtaSub: string;
  mapsDirectionsBtn: string;
  mapsShortcutLabel: string;
  nearbyHeading: string;
  nearbySubheading: string;
  indicativeBadge: string;
  attractionsHeading: string;
  attractionsSubheading: string;
  allCategories: string;
  categories: Record<AttractionCategory, string>;
  mapHeading: string;
  mapSubheading: string;
  mapModeOsm: string;
  mapModeGoogle: string;
  mapFocusDowntown: string;
  mapShowAll: string;
  mapHotelLegend: string;
  distanceLabel: string;
  walkLabel: string;
  driveLabel: string;
  transportLabel: string;
  openMapsBtn: string;
  directionsBtn: string;
  fullGuideBtn: string;
  linkedToursTitle: string;
  noLinkedTourNote: string;
  askWhatsAppBtn: string;
  exploreTourBtn: string;
  privateOptionLabel: string;
  sharedOptionLabel: string;
  closingHeadline: string;
  closingSubheadline: string;
  closingNote: string;
  bookStayBtn: string;
  exploreTripsBtn: string;
}

export const LOCATION_PORTAL_COPY: Record<Locale, LocationPortalCopy> = {
  ar: {
    sectionTitle: "في قلب أسوان.. أقرب إلى كل ما تحب اكتشافه",
    sectionSubtitle:
      "استمتع بإقامة مميزة في فندق الكيلاني، بموقع استراتيجي في قلب وسط البلد بأسوان، بالقرب من السوق السياحي وكورنيش النيل وأهم المعالم والخدمات والمواصلات. ابدأ رحلتك في أسوان من موقع يجمع بين الراحة وسهولة الوصول إلى كل ما تريد اكتشافه.",
    mapsSpotlightHeading: "موقعنا على الخريطة – Find Us on Google Maps",
    mapsSpotlightCtaAr: "افتح موقع الفندق على Google Maps",
    mapsSpotlightCtaSub: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsDirectionsBtn: "احصل على الاتجاهات مباشرة إلى الفندق",
    mapsShortcutLabel: "الموقع على Google Maps",
    nearbyHeading: "المسافات إلى أهم الأماكن والخدمات القريبة",
    nearbySubheading:
      "مسافات استرشادية دقيقة انطلاقاً من موقع فندق الكيلاني في وسط البلد بأسوان لتخطيط وصولك وتنقلاتك بسهولة.",
    indicativeBadge: "مسافة استرشادية",
    attractionsHeading: "اكتشف أجمل معالم أسوان – Explore Aswan Attractions",
    attractionsSubheading:
      "استعرض أهم المعالم الأثرية، الجزر النيلية، التراث النوبي، والأسواق — واضغط على أي معلم لعرض التفاصيل والمسافة والرحلات المرتبطة به.",
    allCategories: "جميع المعالم",
    categories: {
      monuments: "المعالم الأثرية والتاريخية",
      islands_nature: "الجزر والطبيعة",
      nubian_heritage: "الثقافة والتراث النوبي",
      markets_leisure: "الأسواق والمناطق الترفيهية",
      transport: "المواصلات والخدمات",
    },
    mapHeading: "الخريطة التفاعلية الشاملة لأسوان وموقع الفندق",
    mapSubheading:
      "اضغط على أي علامة ملونة لعرض المسافة، زمن الوصول، أو فتح الاتجاهات عبر Google Maps مباشرة.",
    mapModeOsm: "خريطة أسوان التفاعلية (كافة المعالم)",
    mapModeGoogle: "دبوس الفندق على Google Maps",
    mapFocusDowntown: "تركيز على وسط البلد",
    mapShowAll: "عرض كل معالم أسوان",
    mapHotelLegend: "فندق الكيلاني أسوان (موقعك المركزي)",
    distanceLabel: "المسافة الاسترشادية من الفندق",
    walkLabel: "سيراً على الأقدام",
    driveLabel: "بالسيارة / المركب",
    transportLabel: "وسيلة الانتقال المناسبة",
    openMapsBtn: "الموقع على Google Maps",
    directionsBtn: "عرض الاتجاهات",
    fullGuideBtn: "صفحة الدليل الكامل",
    linkedToursTitle: "الرحلات المعتمدة المرتبطة بهذا المعلم",
    noLinkedTourNote:
      "لا توجد باقة رحلة ثابتة مرتبطة حالياً؛ يمكنك تنسيق الزيارة أو سيارة خاصة مباشرة مع الاستقبال عبر الواتساب (01124809095).",
    askWhatsAppBtn: "استفسار وحجز عبر واتساب",
    exploreTourBtn: "تفاصيل وحجز الرحلة",
    privateOptionLabel: "رحلة خاصة",
    sharedOptionLabel: "رحلة مشتركة / فرد",
    closingHeadline: "أسوان أقرب إليك.. وإقامتك تبدأ من الكيلاني.",
    closingSubheadline: "Discover Aswan. Stay with Keylany.",
    closingNote:
      "آلية الحجز المباشر: يراجع موظف الاستقبال التوافر أولاً، ثم يرسل تفاصيل العربون، ويُعتمد الحجز فور التحقق من الاستلام.",
    bookStayBtn: "احجز إقامتك الآن – Book Your Stay",
    exploreTripsBtn: "اكتشف رحلات أسوان – Explore Aswan Trips",
  },
  en: {
    sectionTitle: "Discover Aswan from the Heart of the City",
    sectionSubtitle:
      "Enjoy a comfortable stay at Keylany Hotel Aswan, ideally positioned in Downtown Aswan close to the Tourist Market, Nile Corniche, railway station, and major historical sights—making every excursion effortless from the moment you step outside.",
    mapsSpotlightHeading: "Find Us on Google Maps – موقعنا على الخريطة",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "افتح موقع الفندق على Google Maps",
    mapsDirectionsBtn: "Open Turn-by-Turn Directions to Hotel",
    mapsShortcutLabel: "Hotel on Maps",
    nearbyHeading: "Distances to Key Hubs & Services",
    nearbySubheading:
      "Indicative travel distances and estimated walk or drive times from Keylany Hotel Aswan in Downtown.",
    indicativeBadge: "Indicative distance",
    attractionsHeading: "Explore Aswan Attractions – اكتشف أجمل معالم أسوان",
    attractionsSubheading:
      "Browse ancient temples, lush Nile islands, Nubian heritage villages, and downtown markets—select any landmark for travel details, directions, and linked hotel tours.",
    allCategories: "All Attractions",
    categories: {
      monuments: "Archaeological & Historical",
      islands_nature: "Islands & Nature",
      nubian_heritage: "Nubian Culture & Heritage",
      markets_leisure: "Markets & Leisure",
      transport: "Transport Hubs",
    },
    mapHeading: "Interactive Aswan Explorer Map",
    mapSubheading:
      "Tap any color-coded marker to view indicative distance, travel time, and direct Google Maps directions.",
    mapModeOsm: "Interactive Multi-Pin Explorer",
    mapModeGoogle: "Official Google Maps View",
    mapFocusDowntown: "Focus Downtown",
    mapShowAll: "Show All Landmarks",
    mapHotelLegend: "Keylany Hotel Aswan (Central Base)",
    distanceLabel: "Indicative Distance from Hotel",
    walkLabel: "Walking Time",
    driveLabel: "Drive / Boat Time",
    transportLabel: "Best Way to Reach",
    openMapsBtn: "Open on Google Maps",
    directionsBtn: "Get Directions",
    fullGuideBtn: "Full Attraction Guide",
    linkedToursTitle: "Registered Hotel Tours Linked to This Landmark",
    noLinkedTourNote:
      "No pre-set tour package is linked yet. Coordinate a private car, boat, or reception guidance anytime via WhatsApp (01124809095).",
    askWhatsAppBtn: "Coordinate on WhatsApp",
    exploreTourBtn: "View & Book Tour",
    privateOptionLabel: "Private",
    sharedOptionLabel: "Shared / Per Person",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "أسوان أقرب إليك.. وإقامتك تبدأ من الكيلاني.",
    closingNote:
      "Direct booking flow: Reception first reviews availability, then shares deposit instructions, and officially confirms upon verification.",
    bookStayBtn: "Book Your Stay – احجز إقامتك الآن",
    exploreTripsBtn: "Explore Aswan Trips – اكتشف رحلات أسوان",
  },
  it: {
    sectionTitle: "Scopri Assuan dal Cuore della Città",
    sectionSubtitle:
      "Soggiorna al Keylany Hotel Aswan nel centro di Assuan, vicino al Mercato Turistico, alla Corniche del Nilo, alla stazione ferroviaria e alle principali meraviglie nubiane.",
    mapsSpotlightHeading: "Trovaci su Google Maps",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "Apri la posizione dell'hotel su Google Maps",
    mapsDirectionsBtn: "Ottieni Indicazioni Stradali per l'Hotel",
    mapsShortcutLabel: "Mappa Hotel",
    nearbyHeading: "Distanze da Luoghi Chiave e Trasporti",
    nearbySubheading:
      "Distanze indicative e tempi di percorrenza a piedi o in auto dal Keylany Hotel Aswan.",
    indicativeBadge: "Distanza indicativa",
    attractionsHeading: "Esplora le Meraviglie di Assuan",
    attractionsSubheading:
      "Templi millenari, isole verdi del Nilo, villaggi nubiani e bazar tradizionali: clicca per dettagli, indicazioni e tour.",
    allCategories: "Tutte le Attrazioni",
    categories: {
      monuments: "Monumenti Archeologici",
      islands_nature: "Isole e Natura",
      nubian_heritage: "Cultura e Tradizione Nubiana",
      markets_leisure: "Mercati e Svago",
      transport: "Trasporti",
    },
    mapHeading: "Mappa Interattiva di Assuan",
    mapSubheading:
      "Clicca su ogni segnaposto per vedere distanza, percorso e indicazioni su Google Maps.",
    mapModeOsm: "Mappa Interattiva Assuan",
    mapModeGoogle: "Vista Ufficiale Google Maps",
    mapFocusDowntown: "Focus Centro",
    mapShowAll: "Mostra Tutto",
    mapHotelLegend: "Keylany Hotel Aswan (Posizione Centrale)",
    distanceLabel: "Distanza dall'Hotel",
    walkLabel: "A Piedi",
    driveLabel: "In Auto / Barca",
    transportLabel: "Mezzo Consigliato",
    openMapsBtn: "Apri su Google Maps",
    directionsBtn: "Indicazioni",
    fullGuideBtn: "Guida Completa",
    linkedToursTitle: "Escursioni Registrate Collegate",
    noLinkedTourNote:
      "Nessun pacchetto fisso collegato al momento: contatta la reception su WhatsApp (01124809095) per organizzare il trasferimento.",
    askWhatsAppBtn: "Chiedi su WhatsApp",
    exploreTourBtn: "Dettagli e Prenotazione Tour",
    privateOptionLabel: "Privato",
    sharedOptionLabel: "Condiviso / Persona",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "Assuan più vicina a te. Il tuo viaggio inizia al Keylany.",
    closingNote:
      "Conferma trasparente: la reception verifica la disponibilità e conferma dopo il deposito.",
    bookStayBtn: "Prenota il Soggiorno",
    exploreTripsBtn: "Esplora le Escursioni ad Assuan",
  },
  es: {
    sectionTitle: "Descubre Asuán desde el Corazón de la Ciudad",
    sectionSubtitle:
      "Disfruta una estancia privilegiada en Keylany Hotel Aswan, en pleno centro junto al Mercado Turístico, la Corniche del Nilo y los principales servicios e hitos históricos.",
    mapsSpotlightHeading: "Encuéntranos en Google Maps",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "Abrir ubicación del hotel en Google Maps",
    mapsDirectionsBtn: "Cómo Llegar al Hotel",
    mapsShortcutLabel: "Ver en Mapa",
    nearbyHeading: "Distancias a Puntos Clave",
    nearbySubheading:
      "Distancias orientativas y tiempos estimados a pie o en coche desde Keylany Hotel Aswan.",
    indicativeBadge: "Distancia orientativa",
    attractionsHeading: "Explora los Atractivos de Asuán",
    attractionsSubheading:
      "Templos milenarios, islas del Nilo, tradición nubia y mercados locales: toca cada lugar para ver distancias, rutas y excursiones.",
    allCategories: "Todos los Lugares",
    categories: {
      monuments: "Monumentos Históricos",
      islands_nature: "Islas y Naturaleza",
      nubian_heritage: "Cultura Nubia",
      markets_leisure: "Mercados y Ocio",
      transport: "Transporte",
    },
    mapHeading: "Mapa Interactivo de Asuán",
    mapSubheading:
      "Pulsa cualquier marcador para consultar distancia, ruta y abrir Google Maps.",
    mapModeOsm: "Mapa Interactivo de Asuán",
    mapModeGoogle: "Vista Oficial Google Maps",
    mapFocusDowntown: "Centrar en Centro",
    mapShowAll: "Ver Todos",
    mapHotelLegend: "Keylany Hotel Aswan (Base Central)",
    distanceLabel: "Distancia desde el Hotel",
    walkLabel: "A Pie",
    driveLabel: "En Coche / Barca",
    transportLabel: "Transporte Recomendado",
    openMapsBtn: "Abrir en Google Maps",
    directionsBtn: "Cómo Llegar",
    fullGuideBtn: "Guía Completa",
    linkedToursTitle: "Excursiones Oficiales Vinculadas",
    noLinkedTourNote:
      "Sin tarifa fija vinculada: coordina traslado o visita directamente con recepción por WhatsApp (01124809095).",
    askWhatsAppBtn: "Consultar por WhatsApp",
    exploreTourBtn: "Ver y Reservar Tour",
    privateOptionLabel: "Privado",
    sharedOptionLabel: "Compartido / Persona",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "Asuán más cerca de ti. Tu estancia comienza en Keylany.",
    closingNote:
      "Reserva directa: recepción revisa disponibilidad primero y confirma tras verificar el depósito.",
    bookStayBtn: "Reserva tu Estancia",
    exploreTripsBtn: "Explora Tours en Asuán",
  },
  fr: {
    sectionTitle: "Découvrez Assouan depuis le Cœur de la Ville",
    sectionSubtitle:
      "Séjournez au Keylany Hotel Aswan au centre-ville, à quelques pas du marché touristique, de la Corniche du Nil, de la gare et des trésors nubiens.",
    mapsSpotlightHeading: "Trouvez-nous sur Google Maps",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "Ouvrir la localisation sur Google Maps",
    mapsDirectionsBtn: "Itinéraire Direct vers l'Hôtel",
    mapsShortcutLabel: "Carte Hôtel",
    nearbyHeading: "Distances vers les Lieux Clés",
    nearbySubheading:
      "Distances indicatives et temps estimés à pied ou en voiture depuis le Keylany Hotel Aswan.",
    indicativeBadge: "Distance indicative",
    attractionsHeading: "Explorer les Merveilles d'Assouan",
    attractionsSubheading:
      "Temples antiques, îles du Nil, villages nubiens et souk : cliquez pour consulter détails, itinéraires et excursions liées.",
    allCategories: "Tous les Sites",
    categories: {
      monuments: "Sites Historiques",
      islands_nature: "Îles & Nature",
      nubian_heritage: "Culture Nubienne",
      markets_leisure: "Marchés & Détente",
      transport: "Transports",
    },
    mapHeading: "Carte Interactive d'Assouan",
    mapSubheading:
      "Cliquez sur un marqueur pour afficher la distance, le trajet et l'itinéraire Google Maps.",
    mapModeOsm: "Carte Interactive Multi-Points",
    mapModeGoogle: "Vue Officielle Google Maps",
    mapFocusDowntown: "Centre-Ville",
    mapShowAll: "Tout Afficher",
    mapHotelLegend: "Keylany Hotel Aswan (Base Centrale)",
    distanceLabel: "Distance depuis l'Hôtel",
    walkLabel: "À Pied",
    driveLabel: "En Voiture / Bateau",
    transportLabel: "Moyen Recommandé",
    openMapsBtn: "Ouvrir dans Google Maps",
    directionsBtn: "Itinéraire",
    fullGuideBtn: "Guide Complet",
    linkedToursTitle: "Excursions Officielles Associées",
    noLinkedTourNote:
      "Aucun forfait fixe associé : organisez votre visite ou transfert directement avec la réception sur WhatsApp (01124809095).",
    askWhatsAppBtn: "Demander sur WhatsApp",
    exploreTourBtn: "Voir & Réserver le Tour",
    privateOptionLabel: "Privé",
    sharedOptionLabel: "Partagé / Personne",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "Assouan à portée de main. Votre voyage commence chez Keylany.",
    closingNote:
      "Réservation directe : la réception vérifie d'abord la disponibilité puis confirme après vérification de l'acompte.",
    bookStayBtn: "Réservez Votre Séjour",
    exploreTripsBtn: "Découvrir les Excursions",
  },
  de: {
    sectionTitle: "Entdecken Sie Assuan vom Herzen der Stadt aus",
    sectionSubtitle:
      "Übernachten Sie im zentral gelegenen Keylany Hotel Aswan, nahe Basar, Nil-Corniche, Bahnhof und den berühmtesten Sehenswürdigkeiten Assuans.",
    mapsSpotlightHeading: "Auf Google Maps finden",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "Hotelstandort auf Google Maps öffnen",
    mapsDirectionsBtn: "Direkte Route zum Hotel öffnen",
    mapsShortcutLabel: "Hotelkarte",
    nearbyHeading: "Entfernungen zu Wichtigen Orten",
    nearbySubheading:
      "Richtwerte für Entfernungen sowie geschätzte Geh- oder Fahrzeiten ab dem Keylany Hotel Aswan.",
    indicativeBadge: "Richtwert",
    attractionsHeading: "Sehenswürdigkeiten in Assuan Entdecken",
    attractionsSubheading:
      "Antike Tempel, grüne Nilinseln, nubische Dörfer und Basare – für Infos, Route und verknüpfte Touren anklicken.",
    allCategories: "Alle Orte",
    categories: {
      monuments: "Antike Monumente",
      islands_nature: "Inseln & Natur",
      nubian_heritage: "Nubische Kultur",
      markets_leisure: "Märkte & Freizeit",
      transport: "Verkehr & Anreise",
    },
    mapHeading: "Interaktive Karte von Assuan",
    mapSubheading:
      "Klicken Sie auf einen Marker für Entfernung, Anfahrt und direkte Google Maps Route.",
    mapModeOsm: "Interaktive Erkundungskarte",
    mapModeGoogle: "Offizielle Google Maps Ansicht",
    mapFocusDowntown: "Zentrum Assuan",
    mapShowAll: "Alle Anzeigen",
    mapHotelLegend: "Keylany Hotel Aswan (Ihr Standort)",
    distanceLabel: "Entfernung ab Hotel",
    walkLabel: "Zu Fuß",
    driveLabel: "Fahrt / Boot",
    transportLabel: "Empfohlene Anreise",
    openMapsBtn: "Auf Google Maps öffnen",
    directionsBtn: "Routenplaner",
    fullGuideBtn: "Vollständiger Guide",
    linkedToursTitle: "Verknüpfte Hotel-Touren",
    noLinkedTourNote:
      "Aktuell keine fixe Tour verknüpft – organisieren Sie Ihre Fahrt bequem per WhatsApp an der Rezeption (01124809095).",
    askWhatsAppBtn: "Per WhatsApp anfragen",
    exploreTourBtn: "Tour ansehen & buchen",
    privateOptionLabel: "Privat",
    sharedOptionLabel: "Gruppe / Person",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "Assuan zum Greifen nah – Ihr Aufenthalt beginnt im Keylany.",
    closingNote:
      "Direktbuchung: Die Rezeption prüft zuerst die Verfügbarkeit und bestätigt nach Prüfung der Anzahlung.",
    bookStayBtn: "Jetzt Aufenthalt Buchen",
    exploreTripsBtn: "Assuan-Ausflüge Entdecken",
  },
  ru: {
    sectionTitle: "Откройте Асуан из Самого Сердца Города",
    sectionSubtitle:
      "Остановитесь в Keylany Hotel Aswan в центре города — рядом с рынком, набережной Нила, вокзалом и главными историческими памятниками Асуана.",
    mapsSpotlightHeading: "Мы на Google Картах",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "Открыть отель в Google Maps",
    mapsDirectionsBtn: "Построить маршрут до отеля",
    mapsShortcutLabel: "На карте",
    nearbyHeading: "Расстояния до Ключевых Точек",
    nearbySubheading:
      "Ориентировочные расстояния и время в пути пешком или на транспорте от Keylany Hotel Aswan.",
    indicativeBadge: "Ориентировочно",
    attractionsHeading: "Исследуйте Достопримечательности Асуана",
    attractionsSubheading:
      "Древние храмы, зелёные острова Нила, нубийская культура и базар — выберите место для просмотра маршрута и экскурсий.",
    allCategories: "Все места",
    categories: {
      monuments: "Памятники истории",
      islands_nature: "Острова и природа",
      nubian_heritage: "Нубийская культура",
      markets_leisure: "Рынки и отдых",
      transport: "Транспорт",
    },
    mapHeading: "Интерактивная Карта Асуана",
    mapSubheading:
      "Нажмите на любую метку, чтобы увидеть расстояние, маршрут и открыть Google Карты.",
    mapModeOsm: "Интерактивная карта мест",
    mapModeGoogle: "Официальный Google Maps",
    mapFocusDowntown: "Центр Асуана",
    mapShowAll: "Показать все",
    mapHotelLegend: "Keylany Hotel Aswan (Ваш отель)",
    distanceLabel: "Расстояние от отеля",
    walkLabel: "Пешком",
    driveLabel: "Авто / Лодка",
    transportLabel: "Как добраться",
    openMapsBtn: "Открыть в Google Maps",
    directionsBtn: "Маршрут",
    fullGuideBtn: "Подробнее о месте",
    linkedToursTitle: "Связанные Экскурсии Отеля",
    noLinkedTourNote:
      "Готовый пакет не привязан: свяжитесь со стойкой в WhatsApp (01124809095) для индивидуального трансфера.",
    askWhatsAppBtn: "Спросить в WhatsApp",
    exploreTourBtn: "Подробнее и бронь тура",
    privateOptionLabel: "Частный",
    sharedOptionLabel: "Групповой / чел.",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "Асуан ближе к вам. Ваше путешествие начинается в Keylany.",
    closingNote:
      "Прямая бронь: сначала стойка проверяет наличие мест, затем отправляет реквизиты депозита и подтверждает бронь.",
    bookStayBtn: "Забронировать Проживание",
    exploreTripsBtn: "Смотреть Экскурсии Асуана",
  },
  zh: {
    sectionTitle: "从市中心出发，近距离探索阿斯旺",
    sectionSubtitle:
      "下榻阿斯旺凯拉尼酒店市中心黄金位置，步行即达传统集市、尼罗河滨海大道、火车站与各大地标，让您的旅程从容便捷。",
    mapsSpotlightHeading: "在 Google 地图查看酒店位置",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "在 Google Maps 打开酒店精准定位",
    mapsDirectionsBtn: "获取直达酒店导航路线",
    mapsShortcutLabel: "酒店地图定位",
    nearbyHeading: "周边重要地点距离",
    nearbySubheading:
      "从阿斯旺凯拉尼酒店出发前往主要景点与交通枢纽的参考距离与时间。",
    indicativeBadge: "参考距离",
    attractionsHeading: "探索阿斯旺著名景点",
    attractionsSubheading:
      "点击任意古老神庙、尼罗河绿岛、努比亚村落或集市，查看详情、导航与关联行程。",
    allCategories: "全部景点",
    categories: {
      monuments: "古迹与历史神庙",
      islands_nature: "尼罗河岛屿与自然",
      nubian_heritage: "努比亚文化与传统",
      markets_leisure: "集市与休闲区",
      transport: "交通枢纽",
    },
    mapHeading: "阿斯旺全景交互式地图",
    mapSubheading:
      "点击地图上任意彩色标记，查看距离、交通方式并直接打开 Google 地图导航。",
    mapModeOsm: "阿斯旺全览交互地图",
    mapModeGoogle: "Google 地图官方坐标",
    mapFocusDowntown: "聚焦市中心",
    mapShowAll: "显示全部景点",
    mapHotelLegend: "阿斯旺凯拉尼酒店（市中心原点）",
    distanceLabel: "距酒店参考距离",
    walkLabel: "步行时间",
    driveLabel: "驾车 / 乘船",
    transportLabel: "推荐前往方式",
    openMapsBtn: "在 Google 地图打开",
    directionsBtn: "路线导航",
    fullGuideBtn: "查看完整攻略",
    linkedToursTitle: "已关联酒店官方行程",
    noLinkedTourNote:
      "该景点暂无固定套餐价格，欢迎随时通过 WhatsApp (01124809095) 联系酒店前台协助包车或安排行程。",
    askWhatsAppBtn: "WhatsApp 咨询行程",
    exploreTourBtn: "查看并预订行程",
    privateOptionLabel: "私人包车",
    sharedOptionLabel: "拼团/每人",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "阿斯旺近在咫尺，美好旅程从凯拉尼启程。",
    closingNote:
      "直订确认机制：前台核房确认空余后发送订金指引，核验无误即正式确认。",
    bookStayBtn: "立即预订住宿",
    exploreTripsBtn: "探索阿斯旺精选行程",
  },
  ja: {
    sectionTitle: "アスワン中心部から、旅のすべてをもっと身近に",
    sectionSubtitle:
      "スーク市場やナイル川コーニッシュ、アスワン駅に近い市中心の絶好のロケーション。ケイラニ・ホテルから快適なアスワン観光をスタートしましょう。",
    mapsSpotlightHeading: "Google マップでホテルの場所を確認",
    mapsSpotlightCtaAr: "OPEN HOTEL LOCATION ON GOOGLE MAPS",
    mapsSpotlightCtaSub: "Google Maps でホテルの公式位置を開く",
    mapsDirectionsBtn: "ホテルへのルート案内を開く",
    mapsShortcutLabel: "Googleマップ",
    nearbyHeading: "主要スポット・交通機関までの距離",
    nearbySubheading:
      "ケイラニ・ホテル・アスワンからの目安距離と徒歩・車での所要時間です。",
    indicativeBadge: "目安距離",
    attractionsHeading: "アスワンの名所を探索",
    attractionsSubheading:
      "古代神殿、緑豊かなナイルの島々、ヌビア文化、市場などをタップして詳細・行き方・関連ツアーをご覧いただけます。",
    allCategories: "すべて表示",
    categories: {
      monuments: "歴史・考古学遺跡",
      islands_nature: "島々・自然",
      nubian_heritage: "ヌビア文化・伝統",
      markets_leisure: "市場・散策スポット",
      transport: "交通アクセス",
    },
    mapHeading: "アスワン・インタラクティブマップ",
    mapSubheading:
      "各ピンをクリックするとホテルからの距離・移動手段・Googleマップ経路が表示されます。",
    mapModeOsm: "インタラクティブ周辺マップ",
    mapModeGoogle: "Google マップ公式表示",
    mapFocusDowntown: "市街地を拡大",
    mapShowAll: "全スポットを表示",
    mapHotelLegend: "Keylany Hotel Aswan（拠点）",
    distanceLabel: "ホテルからの目安距離",
    walkLabel: "徒歩所要時間",
    driveLabel: "車・ボート所要時間",
    transportLabel: "推奨アクセス手段",
    openMapsBtn: "Google マップで開く",
    directionsBtn: "ルート案内",
    fullGuideBtn: "詳細ガイドページ",
    linkedToursTitle: "関連するホテル公認ツアー",
    noLinkedTourNote:
      "現在このスポットに固定料金ツアーは登録されていません。専用車や船の手配はフロントWhatsApp（01124809095）へお気軽にご相談ください。",
    askWhatsAppBtn: "WhatsApp で相談",
    exploreTourBtn: "ツアー詳細・予約",
    privateOptionLabel: "貸切",
    sharedOptionLabel: "混載／1名あたり",
    closingHeadline: "Discover Aswan. Stay with Keylany.",
    closingSubheadline: "アスワンがもっと近くに。旅の始まりはケイラニから。",
    closingNote:
      "安心予約フロー：フロントが空室を確認後にデポジット案内をお送りし、確認後に正式確定します。",
    bookStayBtn: "宿泊を予約する",
    exploreTripsBtn: "アスワンツアーを見る",
  },
};

export function getLocationPortalCopy(locale: Locale): LocationPortalCopy {
  return LOCATION_PORTAL_COPY[locale] ?? LOCATION_PORTAL_COPY.en;
}
