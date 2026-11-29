import type { Locale } from "@/types/hotel";

export interface UiCopyBundle {
  quickBar: {
    header: string;
    checkIn: string;
    checkOut: string;
    roomType: string;
    guests: string;
    max: string;
    cta: string;
    mobileCta: string;
    waLabel: string;
    bookingComShort: string;
    waInquiryPrefix: string;
  };
  roomCta: {
    bestDirectRate: string;
    directRatePerNight: string;
    bookViaWhatsApp: string;
    bookOnBookingCom: string;
    shareRoom: string;
    shareShort: string;
  };
  heroExtra: {
    verifiedBadge: string;
    bookingComCta: string;
    whatsappDirectCta: string;
    badgeReception: string;
    badgeDowntown: string;
    badgeDirectRate: string;
    badgeWifiAc: string;
  };
  floating: {
    waLabel: string;
    callLabel: string;
    waGreeting: string;
  };
  reviews: {
    eyebrow: string;
    title: string;
    subtitle: string;
  };
  socialHub: {
    eyebrow: string;
    title: string;
    subtitle: string;
    followCta: string;
    bookCta: string;
    channels: {
      facebook: { title: string; handle: string; desc: string };
      instagram: { title: string; handle: string; desc: string };
      tiktok: { title: string; handle: string; desc: string };
      bookingCom: { title: string; handle: string; desc: string };
      whatsapp: { title: string; handle: string; desc: string };
    };
  };
}

export const UI_COPY: Record<Locale, UiCopyBundle> = {
  ar: {
    quickBar: {
      header: "تحقق من التوافر وأفضل سعر مباشر الآن",
      checkIn: "تاريخ الوصول",
      checkOut: "تاريخ المغادرة",
      roomType: "نوع الغرفة",
      guests: "الأفراد",
      max: "حتى",
      cta: "احجز الآن",
      mobileCta: "احجز الآن",
      waLabel: "واتساب",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "مرحباً فندق الكيلاني أسوان، أرغب في الاستفسار عن التوافر والحجز المباشر",
    },
    roomCta: {
      bestDirectRate: "أفضل سعر مباشر",
      directRatePerNight: "السعر المباشر / ليلة",
      bookViaWhatsApp: "احجز عبر واتساب",
      bookOnBookingCom: "احجز عبر Booking.com",
      shareRoom: "مشاركة الغرفة",
      shareShort: "مشاركة",
    },
    heroExtra: {
      verifiedBadge: "ضيافة أسوانية موثقة • 25 غرفة فندقية",
      bookingComCta: "احجز عبر Booking.com",
      whatsappDirectCta: "واتساب الاستقبال المباشر",
      badgeReception: "استقبال 24 ساعة",
      badgeDowntown: "قلب وسط البلد • أسوان",
      badgeDirectRate: "أفضل سعر مباشر",
      badgeWifiAc: "تكييف وواي فاي مجاني",
    },
    floating: {
      waLabel: "واتساب الاستقبال",
      callLabel: "اتصال مباشر بالاستقبال",
      waGreeting: "مرحباً فندق الكيلاني أسوان، أرغب في الاستفسار عن حجز إقامة.",
    },
    reviews: {
      eyebrow: "آراء ضيوفنا",
      title: "تقييمات نزلاء فندق الكيلاني",
      subtitle: "تجارب وانطباعات حقيقية لنزلائنا في وسط مدينة أسوان.",
    },
    socialHub: {
      eyebrow: "تواصل معنا يومياً",
      title: "تابعوا أجواء فندق الكيلاني والحجز الرسمي",
      subtitle:
        "شاهدوا أحدث صور الغرف والأجواء الحقيقية في قلب أسوان عبر حساباتنا الرسمية، أو احجزوا فوراً عبر الواتساب أو صفحتنا المعتمدة على Booking.com.",
      followCta: "زيارة الحساب الرسمي",
      bookCta: "الحجز الآن",
      channels: {
        facebook: {
          title: "فيسبوك الرسمي",
          handle: "Keylany Hotel Aswan",
          desc: "أخبار الفندق وتحديثات الاستقبال والتواصل المباشر.",
        },
        instagram: {
          title: "إنستغرام",
          handle: "@keylanyhotel",
          desc: "جولات بصرية للغرف وإطلالات أسوان الساحرة.",
        },
        tiktok: {
          title: "تيك توك",
          handle: "@keylany.hotel.asw",
          desc: "فيديوهات حية لأجواء الضيافة والغرف من قلب الفندق.",
        },
        bookingCom: {
          title: "Booking.com الرسمي",
          handle: "Keylany Downtown Aswan",
          desc: "احجز مباشرة عبر صفحتنا المعتمدة على Booking.com.",
        },
        whatsapp: {
          title: "واتساب الاستقبال المباشر",
          handle: "01124809095",
          desc: "رد فوري وتنسيق سريع للحجز والمواعيد على مدار الساعة.",
        },
      },
    },
  },
  en: {
    quickBar: {
      header: "Instant Direct Rate & Availability Check",
      checkIn: "Check-in",
      checkOut: "Check-out",
      roomType: "Room Type",
      guests: "Guests",
      max: "Max",
      cta: "Book Now",
      mobileCta: "Book Now",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "Hello Keylany Hotel Aswan, I would like to check direct availability",
    },
    roomCta: {
      bestDirectRate: "Best Direct Rate",
      directRatePerNight: "Direct Rate / Night",
      bookViaWhatsApp: "Book via WhatsApp",
      bookOnBookingCom: "Book on Booking.com",
      shareRoom: "Share room",
      shareShort: "Share",
    },
    heroExtra: {
      verifiedBadge: "Verified Hospitality • 25 Authentic Rooms",
      bookingComCta: "Book on Booking.com",
      whatsappDirectCta: "Direct WhatsApp Concierge",
      badgeReception: "24/7 Reception",
      badgeDowntown: "Downtown Aswan",
      badgeDirectRate: "Best Direct Rate",
      badgeWifiAc: "A/C & Free Wi-Fi",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "Call Reception",
      waGreeting: "Hello Keylany Hotel Aswan, I would like to inquire about booking a stay.",
    },
    reviews: {
      eyebrow: "Guest Voices",
      title: "Verified Guest Experiences",
      subtitle: "Genuine feedback from guests who stayed with us in Downtown Aswan.",
    },
    socialHub: {
      eyebrow: "Stay Connected",
      title: "Follow Keylany Hotel & Official Channels",
      subtitle:
        "Explore real guest stories and authentic hotel updates across our official social channels, or reserve directly via WhatsApp and Booking.com.",
      followCta: "Visit Official Page",
      bookCta: "Reserve Now",
      channels: {
        facebook: {
          title: "Facebook Official",
          handle: "Keylany Hotel Aswan",
          desc: "Direct updates, room highlights, and reception news.",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "Unfiltered views of our rooms and downtown Aswan ambiance.",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "Live video clips from our lobby, rooms, and Aswan street vibes.",
        },
        bookingCom: {
          title: "Booking.com Official",
          handle: "Keylany Downtown Aswan",
          desc: "Trusted international reservation on our official Booking.com listing.",
        },
        whatsapp: {
          title: "Direct WhatsApp Desk",
          handle: "+20 112 480 9095",
          desc: "24/7 instant confirmation and direct rate inquiries.",
        },
      },
    },
  },
  it: {
    quickBar: {
      header: "Verifica Disponibilità e Tariffa Diretta",
      checkIn: "Check-in",
      checkOut: "Check-out",
      roomType: "Tipologia Camera",
      guests: "Ospiti",
      max: "Max",
      cta: "Prenota Ora",
      mobileCta: "Prenota Ora",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "Salve Keylany Hotel Aswan, vorrei verificare la disponibilità",
    },
    roomCta: {
      bestDirectRate: "Miglior Tariffa Diretta",
      directRatePerNight: "Tariffa Diretta / Notte",
      bookViaWhatsApp: "Prenota su WhatsApp",
      bookOnBookingCom: "Prenota su Booking.com",
      shareRoom: "Condividi camera",
      shareShort: "Condividi",
    },
    heroExtra: {
      verifiedBadge: "Ospitalità Certificata • 25 Camere Reali",
      bookingComCta: "Prenota su Booking.com",
      whatsappDirectCta: "WhatsApp Reception Diretta",
      badgeReception: "Reception 24h",
      badgeDowntown: "Centro di Assuan",
      badgeDirectRate: "Miglior Tariffa Diretta",
      badgeWifiAc: "Aria Condizionata & Wi-Fi",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "Chiama Reception",
      waGreeting: "Salve Keylany Hotel Aswan, vorrei informazioni per prenotare un soggiorno.",
    },
    reviews: {
      eyebrow: "Recensioni Ospiti",
      title: "Esperienze Verificate dei Nostri Ospiti",
      subtitle: "Feedback autentici di chi ha soggiornato nel cuore di Assuan.",
    },
    socialHub: {
      eyebrow: "Seguici Live",
      title: "Segui Keylany Hotel e Canali Ufficiali",
      subtitle:
        "Scopri foto e video reali delle nostre camere nel cuore di Assuan o prenota direttamente su WhatsApp e Booking.com.",
      followCta: "Apri Profilo Ufficiale",
      bookCta: "Prenota Ora",
      channels: {
        facebook: {
          title: "Facebook Ufficiale",
          handle: "Keylany Hotel Aswan",
          desc: "Aggiornamenti reali e contatto rapido con l'hotel.",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "Scatti autentici delle camere e dell'atmosfera di Assuan.",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "Brevi video dal vivo dalle nostre camere e dal centro.",
        },
        bookingCom: {
          title: "Booking.com Ufficiale",
          handle: "Keylany Downtown Aswan",
          desc: "Prenota in sicurezza sulla nostra pagina ufficiale Booking.com.",
        },
        whatsapp: {
          title: "WhatsApp Reception",
          handle: "+20 112 480 9095",
          desc: "Assistenza diretta 24 ore su 24 e tariffe immediate.",
        },
      },
    },
  },
  es: {
    quickBar: {
      header: "Consulta Disponibilidad y Tarifa Directa",
      checkIn: "Llegada",
      checkOut: "Salida",
      roomType: "Habitación",
      guests: "Huéspedes",
      max: "Máx",
      cta: "Reservar Ahora",
      mobileCta: "Reservar Ahora",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "Hola Keylany Hotel Aswan, quiero consultar disponibilidad",
    },
    roomCta: {
      bestDirectRate: "Mejor Tarifa Directa",
      directRatePerNight: "Tarifa Directa / Noche",
      bookViaWhatsApp: "Reservar por WhatsApp",
      bookOnBookingCom: "Reservar en Booking.com",
      shareRoom: "Compartir habitación",
      shareShort: "Compartir",
    },
    heroExtra: {
      verifiedBadge: "Hospitalidad Auténtica • 25 Habitaciones",
      bookingComCta: "Reservar en Booking.com",
      whatsappDirectCta: "WhatsApp Recepción Directa",
      badgeReception: "Recepción 24h",
      badgeDowntown: "Centro de Asuán",
      badgeDirectRate: "Mejor Tarifa Directa",
      badgeWifiAc: "A/C y Wi-Fi Gratis",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "Llamar a Recepción",
      waGreeting: "Hola Keylany Hotel Aswan, me gustaría consultar disponibilidad para una estancia.",
    },
    reviews: {
      eyebrow: "Opiniones",
      title: "Experiencias Verificadas de Huéspedes",
      subtitle: "Comentarios reales de huéspedes que se alojaron en el centro de Asuán.",
    },
    socialHub: {
      eyebrow: "Conecta con Nosotros",
      title: "Sigue a Keylany Hotel y Reserva Oficial",
      subtitle:
        "Descubre fotos reales y videos de nuestro hotel en el corazón de Asuán o reserva al instante por WhatsApp y Booking.com.",
      followCta: "Ver Perfil Oficial",
      bookCta: "Reservar Ahora",
      channels: {
        facebook: {
          title: "Facebook Oficial",
          handle: "Keylany Hotel Aswan",
          desc: "Novedades diarias y contacto directo con recepción.",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "Imágenes reales de habitaciones y el ambiente de Asuán.",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "Videos reales de nuestras habitaciones y acogida egipcia.",
        },
        bookingCom: {
          title: "Booking.com Oficial",
          handle: "Keylany Downtown Aswan",
          desc: "Reserva confirmada en nuestro perfil oficial de Booking.com.",
        },
        whatsapp: {
          title: "WhatsApp Directo",
          handle: "+20 112 480 9095",
          desc: "Atención inmediata 24/7 para consultas y reservas.",
        },
      },
    },
  },
  fr: {
    quickBar: {
      header: "Disponibilité & Meilleur Tarif Direct",
      checkIn: "Arrivée",
      checkOut: "Départ",
      roomType: "Chambre",
      guests: "Hôtes",
      max: "Max",
      cta: "Réserver",
      mobileCta: "Réserver",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "Bonjour Keylany Hotel Aswan, je souhaite vérifier la disponibilité",
    },
    roomCta: {
      bestDirectRate: "Meilleur Tarif Direct",
      directRatePerNight: "Tarif Direct / Nuit",
      bookViaWhatsApp: "Réserver via WhatsApp",
      bookOnBookingCom: "Réserver sur Booking.com",
      shareRoom: "Partager la chambre",
      shareShort: "Partager",
    },
    heroExtra: {
      verifiedBadge: "Hospitalité Authentique • 25 Chambres",
      bookingComCta: "Réserver sur Booking.com",
      whatsappDirectCta: "WhatsApp Réception Directe",
      badgeReception: "Réception 24h/24",
      badgeDowntown: "Centre d'Assouan",
      badgeDirectRate: "Meilleur Tarif Direct",
      badgeWifiAc: "Clim & Wi-Fi Gratuit",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "Appeler la Réception",
      waGreeting: "Bonjour Keylany Hotel Aswan, je souhaite réserver un séjour.",
    },
    reviews: {
      eyebrow: "Avis Clients",
      title: "Expériences Vérifiées des Voyageurs",
      subtitle: "Retours authentiques de nos hôtes au cœur d'Assouan.",
    },
    socialHub: {
      eyebrow: "Restons Connectés",
      title: "Suivez Keylany Hotel & Canaux Officiels",
      subtitle:
        "Découvrez la vie réelle de l'hôtel sur nos réseaux officiels ou réservez directement sur WhatsApp et Booking.com.",
      followCta: "Voir la Page Officielle",
      bookCta: "Réserver",
      channels: {
        facebook: {
          title: "Facebook Officiel",
          handle: "Keylany Hotel Aswan",
          desc: "Actualités de l'hôtel et échanges directs.",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "Photos authentiques de nos chambres et d'Assouan.",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "Vidéos immersives de notre accueil au centre-ville.",
        },
        bookingCom: {
          title: "Booking.com Officiel",
          handle: "Keylany Downtown Aswan",
          desc: "Réservation officielle et fiable sur Booking.com.",
        },
        whatsapp: {
          title: "WhatsApp Réception",
          handle: "+20 112 480 9095",
          desc: "Réponse rapide 24h/24 et tarif direct.",
        },
      },
    },
  },
  de: {
    quickBar: {
      header: "Verfügbarkeit & Direktpreis Prüfen",
      checkIn: "Anreise",
      checkOut: "Abreise",
      roomType: "Zimmertyp",
      guests: "Gäste",
      max: "Max",
      cta: "Jetzt Buchen",
      mobileCta: "Jetzt Buchen",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "Hallo Keylany Hotel Aswan, ich möchte die Verfügbarkeit prüfen",
    },
    roomCta: {
      bestDirectRate: "Bester Direktpreis",
      directRatePerNight: "Direktpreis / Nacht",
      bookViaWhatsApp: "Per WhatsApp buchen",
      bookOnBookingCom: "Auf Booking.com buchen",
      shareRoom: "Zimmer teilen",
      shareShort: "Teilen",
    },
    heroExtra: {
      verifiedBadge: "Echte Gastfreundschaft • 25 Zimmer",
      bookingComCta: "Auf Booking.com buchen",
      whatsappDirectCta: "Direkter WhatsApp-Empfang",
      badgeReception: "24h Rezeption",
      badgeDowntown: "Zentrum Assuan",
      badgeDirectRate: "Bester Direktpreis",
      badgeWifiAc: "Klimaanlage & Gratis WLAN",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "Rezeption anrufen",
      waGreeting: "Hallo Keylany Hotel Aswan, ich möchte nach einem Zimmer fragen.",
    },
    reviews: {
      eyebrow: "Gästestimmen",
      title: "Echte Bewertungen Unserer Gäste",
      subtitle: "Verifizierte Erfahrungen aus dem Zentrum von Assuan.",
    },
    socialHub: {
      eyebrow: "Immer Verbunden",
      title: "Folgen Sie Keylany Hotel & Offizielle Kanäle",
      subtitle:
        "Entdecken Sie echte Eindrücke unseres Hauses auf Social Media oder buchen Sie direkt über WhatsApp & Booking.com.",
      followCta: "Offizielle Seite",
      bookCta: "Jetzt Buchen",
      channels: {
        facebook: {
          title: "Facebook Offiziell",
          handle: "Keylany Hotel Aswan",
          desc: "Aktuelle News und direkter Kontakt zur Rezeption.",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "Echte Einblicke in unsere Zimmer und Assuan.",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "Authentische Clips aus Lobby und Zimmern.",
        },
        bookingCom: {
          title: "Booking.com Offiziell",
          handle: "Keylany Downtown Aswan",
          desc: "Sicher direkt über unseren Booking.com-Eintrag buchen.",
        },
        whatsapp: {
          title: "WhatsApp Empfang",
          handle: "+20 112 480 9095",
          desc: "Sofortige Hilfe rund um die Uhr.",
        },
      },
    },
  },
  ru: {
    quickBar: {
      header: "Быстрая Проверка Мест и Прямой Цены",
      checkIn: "Заезд",
      checkOut: "Выезд",
      roomType: "Номер",
      guests: "Гости",
      max: "Макс.",
      cta: "Забронировать",
      mobileCta: "Забронировать",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "Здравствуйте, Keylany Hotel Aswan! Хочу уточнить наличие мест",
    },
    roomCta: {
      bestDirectRate: "Лучшая Прямая Цена",
      directRatePerNight: "Прямой тариф / ночь",
      bookViaWhatsApp: "Бронь через WhatsApp",
      bookOnBookingCom: "Бронь на Booking.com",
      shareRoom: "Поделиться",
      shareShort: "Поделиться",
    },
    heroExtra: {
      verifiedBadge: "Проверенное гостеприимство • 25 номеров",
      bookingComCta: "Забронировать на Booking.com",
      whatsappDirectCta: "Прямой WhatsApp Ресепшн",
      badgeReception: "Стойка 24/7",
      badgeDowntown: "Центр Асуана",
      badgeDirectRate: "Лучшая Прямая Цена",
      badgeWifiAc: "Кондиционер и Wi-Fi",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "Позвонить на ресепшен",
      waGreeting: "Здравствуйте, Keylany Hotel Aswan! Подскажите по бронированию номера.",
    },
    reviews: {
      eyebrow: "Отзывы гостей",
      title: "Реальные Впечатления Постояльцев",
      subtitle: "Честные отзывы путешественников, остановившихся в центре Асуана.",
    },
    socialHub: {
      eyebrow: "Будем на связи",
      title: "Следите за Keylany Hotel и Официальной Бронью",
      subtitle:
        "Смотрите живые фото и видео из отеля в центре Асуана или бронируйте напрямую через WhatsApp и Booking.com.",
      followCta: "Открыть профиль",
      bookCta: "Забронировать",
      channels: {
        facebook: {
          title: "Официальный Facebook",
          handle: "Keylany Hotel Aswan",
          desc: "Новости отеля и быстрая связь со стойкой.",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "Реальные фото номеров и уюта в Асуане.",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "Короткие видео о жизни отеля и номерах.",
        },
        bookingCom: {
          title: "Официальный Booking.com",
          handle: "Keylany Downtown Aswan",
          desc: "Надёжное бронирование через Booking.com.",
        },
        whatsapp: {
          title: "Прямой WhatsApp",
          handle: "+20 112 480 9095",
          desc: "Мгновенная поддержка и подтверждение 24/7.",
        },
      },
    },
  },
  zh: {
    quickBar: {
      header: "实时房态查询与直订优惠",
      checkIn: "入住",
      checkOut: "退房",
      roomType: "房型",
      guests: "人数",
      max: "最多",
      cta: "立即预订",
      mobileCta: "立即预订",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "您好 Keylany Hotel Aswan，我想咨询以下日期的空房与直订价格",
    },
    roomCta: {
      bestDirectRate: "直订最低价",
      directRatePerNight: "直订价 / 晚",
      bookViaWhatsApp: "WhatsApp 预订",
      bookOnBookingCom: "在 Booking.com 预订",
      shareRoom: "分享房型",
      shareShort: "分享",
    },
    heroExtra: {
      verifiedBadge: "认证品质 • 25 间精选客房",
      bookingComCta: "前往 Booking.com 预订",
      whatsappDirectCta: "WhatsApp 24小时直连前台",
      badgeReception: "24小时前台",
      badgeDowntown: "阿斯旺市中心",
      badgeDirectRate: "官网直订低价",
      badgeWifiAc: "空调 & 免费 Wi-Fi",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "致电前台",
      waGreeting: "您好 Keylany Hotel Aswan，我想咨询客房预订详情。",
    },
    reviews: {
      eyebrow: "住客好评",
      title: "真实住客入住体验",
      subtitle: "来自阿斯旺市中心下榻宾客的真实评价与反馈。",
    },
    socialHub: {
      eyebrow: "关注我们",
      title: "关注凯拉尼酒店与官方预订渠道",
      subtitle:
        "在官方社交账号查看真实无滤镜客房实拍，或通过 WhatsApp 与 Booking.com 官方主页一键预订。",
      followCta: "访问官方主页",
      bookCta: "立即预订",
      channels: {
        facebook: {
          title: "Facebook 官方主页",
          handle: "Keylany Hotel Aswan",
          desc: "获取酒店最新动态与前台直接联络。",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "浏览阿斯旺客房实景与埃及尼罗河风情。",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "观看来自酒店大堂与客房的真实短视频。",
        },
        bookingCom: {
          title: "Booking.com 官方直通",
          handle: "Keylany Downtown Aswan",
          desc: "通过我们的 Booking.com 官方页面放心预订。",
        },
        whatsapp: {
          title: "前台直连 WhatsApp",
          handle: "+20 112 480 9095",
          desc: "全天候 24 小时快速答疑与直订确认。",
        },
      },
    },
  },
  ja: {
    quickBar: {
      header: "空室状況と直接予約のベストレート",
      checkIn: "チェックイン",
      checkOut: "チェックアウト",
      roomType: "客室タイプ",
      guests: "人数",
      max: "最大",
      cta: "今すぐ予約",
      mobileCta: "今すぐ予約",
      waLabel: "WhatsApp",
      bookingComShort: "Booking.com",
      waInquiryPrefix: "こんにちは Keylany Hotel Aswan 様。空室状況と直接予約について伺います",
    },
    roomCta: {
      bestDirectRate: "公式最安値",
      directRatePerNight: "直接予約料金 / 1泊",
      bookViaWhatsApp: "WhatsApp で予約",
      bookOnBookingCom: "Booking.com で予約",
      shareRoom: "この客室を共有",
      shareShort: "共有",
    },
    heroExtra: {
      verifiedBadge: "認定ホスピタリティ • 全25室",
      bookingComCta: "Booking.com で予約",
      whatsappDirectCta: "フロント直通 WhatsApp",
      badgeReception: "24時間フロント",
      badgeDowntown: "アスワン中心部",
      badgeDirectRate: "直接予約最安値",
      badgeWifiAc: "エアコン・無料Wi-Fi",
    },
    floating: {
      waLabel: "WhatsApp",
      callLabel: "フロントへ電話",
      waGreeting: "こんにちは Keylany Hotel Aswan 様。宿泊予約についてお問い合わせしたいです。",
    },
    reviews: {
      eyebrow: "お客様の声",
      title: "ご宿泊ゲストのリアルな評価",
      subtitle: "アスワン中心部にご宿泊されたお客様からの実際のレビュー。",
    },
    socialHub: {
      eyebrow: "公式SNS・予約",
      title: "Keylany Hotel 公式アカウント＆予約",
      subtitle:
        "公式SNSで無修正のリアルな客室やホテルの雰囲気をご覧いただくか、WhatsApp・Booking.com から直接ご予約ください。",
      followCta: "公式ページを見る",
      bookCta: "今すぐ予約",
      channels: {
        facebook: {
          title: "公式 Facebook",
          handle: "Keylany Hotel Aswan",
          desc: "ホテルの最新情報とフロントへの直接連絡。",
        },
        instagram: {
          title: "Instagram",
          handle: "@keylanyhotel",
          desc: "客室とアスワン市街地のリアルな写真。",
        },
        tiktok: {
          title: "TikTok",
          handle: "@keylany.hotel.asw",
          desc: "フロントや客室のありのままの動画クリップ。",
        },
        bookingCom: {
          title: "公式 Booking.com",
          handle: "Keylany Downtown Aswan",
          desc: "公式 Booking.com ページから安心のオンライン予約。",
        },
        whatsapp: {
          title: "直通 WhatsApp",
          handle: "+20 112 480 9095",
          desc: "24時間対応の迅速な空室案内・直接予約。",
        },
      },
    },
  },
};

export function getUiCopy(locale: Locale): UiCopyBundle {
  return UI_COPY[locale] ?? UI_COPY.en;
}
