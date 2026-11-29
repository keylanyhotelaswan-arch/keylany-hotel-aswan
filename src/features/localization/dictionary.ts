import type { BookingStatus, Locale, LocalizedText } from "@/types/hotel";

export function pickLocalized(
  text: Partial<LocalizedText> | undefined | null,
  locale: Locale,
  fallback = ""
): string {
  if (!text) return fallback;
  return text[locale] || text.en || text.ar || fallback;
}

export function formatMoney(
  amount: number,
  currency: "EGP" | "USD",
  locale: Locale = "en"
): string {
  if (currency === "EGP") {
    const formatted = new Intl.NumberFormat(
      locale === "ar" ? "ar-EG" : "en-US",
      { maximumFractionDigits: 0 }
    ).format(amount);
    return locale === "ar" ? `${formatted} ج.م` : `${formatted} EGP`;
  }
  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount);
  return `$${formatted}`;
}

export interface TranslationBundle {
  brandName: string;
  brandSubtitle: string;
  nav: {
    home: string;
    about: string;
    rooms: string;
    allocation: string;
    gallery: string;
    tours: string;
    services: string;
    location: string;
    contact: string;
    bookNow: string;
    faq: string;
    admin: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    subtitle: string;
    ctaPrimary: string;
    ctaSecondary: string;
    placeholderNotice: string;
  };
  nationality: {
    label: string;
    promptTitle: string;
    promptSubtitle: string;
    egyptian: string;
    egyptianBadge: string;
    international: string;
    internationalBadge: string;
    currencyNotice: string;
    selectToReveal: string;
  };
  home: {
    featuredRoomsTitle: string;
    featuredRoomsSubtitle: string;
    viewAllRooms: string;
    facilitiesTitle: string;
    facilitiesSubtitle: string;
    toursHighlightTitle: string;
    toursHighlightSubtitle: string;
    exploreTours: string;
    locationTitle: string;
    locationSubtitle: string;
    openMaps: string;
    workflowTitle: string;
    workflowSubtitle: string;
  };
  rooms: {
    title: string;
    subtitle: string;
    perNight: string;
    upToGuests: string;
    adults: string;
    children: string;
    beds: string;
    size: string;
    sqm: string;
    viewDetails: string;
    requestBooking: string;
    amenitiesTitle: string;
    seasonalRatesTitle: string;
    noRooms: string;
    backToRooms: string;
    availabilityNote: string;
  };
  booking: {
    title: string;
    subtitle: string;
    stepNationality: string;
    stepStay: string;
    stepGuest: string;
    arrivalDate: string;
    departureDate: string;
    adults: string;
    children: string;
    roomsCount: string;
    roomType: string;
    fullName: string;
    phone: string;
    emailOptional: string;
    notes: string;
    summaryTitle: string;
    nightsLabel: string;
    nightlyBreakdown: string;
    avgPerNight: string;
    estimatedTotal: string;
    currencyLabel: string;
    submitButton: string;
    submitting: string;
    successTitle: string;
    successMessage: string;
    referenceCode: string;
    openWhatsApp: string;
    whatsappHint: string;
    processNoticeTitle: string;
    processNoticeBody: string;
    processSteps: string[];
    selectDatesHint: string;
    invalidDates: string;
    occupancyExceeded: string;
  };
  tours: {
    title: string;
    subtitle: string;
    sightseeingTitle: string;
    transfersTitle: string;
    inquireWhatsApp: string;
    catalogNote: string;
  };
  facilities: Record<string, { title: string; desc: string }>;
  statuses: Record<BookingStatus, string>;
  common: {
    checkIn: string;
    checkOut: string;
    phone: string;
    whatsapp: string;
    address: string;
    directions: string;
    loading: string;
    errorGeneric: string;
    save: string;
    cancel: string;
    required: string;
    replaceablePlaceholder: string;
  };
  footer: {
    tagline: string;
    quickLinks: string;
    contactTitle: string;
    policiesTitle: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<Locale, TranslationBundle> = {
  ar: {
    brandName: "فندق الكيلاني – أسوان",
    brandSubtitle: "ضيافة مصرية أصيلة في قلب وسط البلد، أسوان",
    nav: {
      home: "الرئيسية",
      about: "عن الفندق",
      rooms: "الغرف والأجنحة",
      allocation: "نظام التسكين",
      gallery: "معرض الصور",
      tours: "الرحلات والتنقلات",
      services: "خدمات الفندق",
      location: "الموقع",
      contact: "اتصل بنا",
      bookNow: "احجز الآن",
      faq: "الأسئلة الشائعة",
      admin: "لوحة الإدارة",
    },
    hero: {
      eyebrow: "وسط البلد • أسوان، مصر",
      title: "إقامة هادئة وأصيلة في قلب مدينة أسوان",
      subtitle:
        "غرف مكيفة بحمامات خاصة وخدمة استقبال على مدار 24 ساعة على بُعد خطوات من معالم وسط البلد ومحطة قطار أسوان.",
      ctaPrimary: "اطلب حجز غرفتك",
      ctaSecondary: "استكشف الغرف والأسعار",
      placeholderNotice:
        "صور مؤقتة قابلة للاستبدال — يمكن لإدارة الفندق رفع الصور الرسمية من لوحة التحكم.",
    },
    nationality: {
      label: "العملة / فئة الضيف",
      promptTitle: "فئة الضيف والعملة",
      promptSubtitle:
        "اختر فئة الضيف لعرض الأسعار الرسمية بالجنيه أو الدولار فوراً.",
      egyptian: "مصري (EGP)",
      egyptianBadge: "جنيه مصري",
      international: "دولي / أجنبي (USD)",
      internationalBadge: "دولار أمريكي",
      currencyNotice: "الأسعار حسب الموسم وفئة الضيف.",
      selectToReveal: "اختر فئة الضيف لعرض السعر",
    },
    home: {
      featuredRoomsTitle: "الغرف والأجنحة العائلية",
      featuredRoomsSubtitle:
        "خيارات إقامة متنوعة تناسب المسافرين الأفراد والأزواج والعائلات حتى 7 أفراد.",
      viewAllRooms: "عرض جميع الغرف",
      facilitiesTitle: "مرافق وخدمات الفندق المعتمدة",
      facilitiesSubtitle:
        "نحرص على تقديم الأساسيات الموثوقة لرحلة مريحة وآمنة في أسوان.",
      toursHighlightTitle: "الرحلات السياحية والتنقلات",
      toursHighlightSubtitle:
        "تنسيق مباشر لرحلات أبو سمبل، كوم أمبو، إدفو، جزيرة الفنتين، وتوصيلات المطار ومحطة القطار.",
      exploreTours: "عرض قائمة الرحلات والأسعار",
      locationTitle: "موقع مركزي في شارع الكيلاني، وسط أسوان",
      locationSubtitle:
        "25 شارع الكيلاني، الشارع الجديد، بجوار مقام الكيلاني، أمام دارك استور، وسط البلد، أسوان.",
      openMaps: "افتح الموقع على خرائط جوجل",
      workflowTitle: "آلية تأكيد الحجز الشفافة",
      workflowSubtitle:
        "إرسال الطلب لا يعني تأكيداً فورياً؛ يراجع موظف الاستقبال التوافر ثم يرسل تفاصيل العربون لتأكيد الحجز رسمياً.",
    },
    rooms: {
      title: "الغرف والأجنحة",
      subtitle:
        "اختر فئة الضيف وتواريخ إقامتك لعرض السعر الفعلي لكل ليلة من قاعدة البيانات.",
      perNight: "لليلة",
      upToGuests: "تتسع حتى",
      adults: "بالغين",
      children: "أطفال",
      beds: "ترتيب الأسرة",
      size: "المساحة التقريبية",
      sqm: "م²",
      viewDetails: "تفاصيل الغرفة",
      requestBooking: "طلب حجز هذه الغرفة",
      amenitiesTitle: "مرافق الغرفة",
      seasonalRatesTitle: "التسعير الموسمي لهذه الفئة",
      noRooms: "لا توجد غرف متاحة للعرض حالياً.",
      backToRooms: "العودة إلى الغرف",
      availabilityNote:
        "تأكيد التوافر النهائي يتم عبر الاستقبال بعد مراجعة التواريخ المطلوبة.",
    },
    booking: {
      title: "طلب حجز إقامة",
      subtitle:
        "أدخل تفاصيل إقامتك لحساب التكلفة التقديرية وإرسال طلبك مباشرة إلى استقبال الفندق عبر الواتساب.",
      stepNationality: "1. فئة الضيف والعملة",
      stepStay: "2. تواريخ الإقامة والغرفة",
      stepGuest: "3. بيانات الضيف",
      arrivalDate: "تاريخ الوصول",
      departureDate: "تاريخ المغادرة",
      adults: "عدد البالغين",
      children: "عدد الأطفال",
      roomsCount: "عدد الغرف",
      roomType: "نوع الغرفة",
      fullName: "الاسم الكامل",
      phone: "رقم الهاتف / الواتساب",
      emailOptional: "البريد الإلكتروني (اختياري)",
      notes: "ملاحظات إضافية (موعد الوصول، طلب توصيل...)",
      summaryTitle: "ملخص طلب الحجز",
      nightsLabel: "عدد الليالي",
      nightlyBreakdown: "تفاصيل التسعير لكل ليلة",
      avgPerNight: "متوسط سعر الليلة",
      estimatedTotal: "الإجمالي التقديري للإقامة",
      currencyLabel: "العملة",
      submitButton: "تسجيل الطلب وإنشاء رسالة واتساب",
      submitting: "جاري تسجيل الطلب...",
      successTitle: "تم تسجيل طلب الحجز بنجاح",
      successMessage:
        "حالة طلبك الآن: طلب جديد. يرجى إرسال ملخص الطلب عبر الواتساب ليقوم فريق الاستقبال بمراجعة التوافر وإرسال تعليمات العربون.",
      referenceCode: "رقم المرجع",
      openWhatsApp: "إرسال الطلب عبر واتساب الآن",
      whatsappHint: "سيتم فتح واتساب برسالة جاهزة تحتوي على كافة تفاصيل طلبك.",
      processNoticeTitle: "تنبيه مهم حول آلية الحجز",
      processNoticeBody:
        "إرسال هذا الطلب لا يؤكد الحجز تلقائياً. يتم التأكيد فقط بعد موافقة الاستقبال على التوافر واستلام العربون والتحقق منه.",
      processSteps: [
        "1. إرسال طلب العميل",
        "2. التواصل عبر واتساب",
        "3. مراجعة الاستقبال",
        "4. اعتماد التوافر",
        "5. سداد العربون",
        "6. تحقق الموظف",
        "7. حجز مؤكد",
      ],
      selectDatesHint: "اختر تاريخ الوصول والمغادرة لعرض تفاصيل السعر.",
      invalidDates: "يجب أن يكون تاريخ المغادرة بعد تاريخ الوصول.",
      occupancyExceeded:
        "عدد الضيوف يتجاوز السعة القصوى للغرف المختارة؛ يمكنك زيادة عدد الغرف أو اختيار جناح أكبر.",
    },
    tours: {
      title: "الرحلات والتنقلات",
      subtitle: "اكتشف أسوان وما حولها",
      sightseeingTitle: "الجولات السياحية والمعابد",
      transfersTitle: "خدمات التوصيل والانتقالات",
      inquireWhatsApp: "استفسار وحجز عبر واتساب",
      catalogNote:
        "جميع الأسعار قابلة للتنسيق المسبق مع مكتب الاستقبال عبر الواتساب.",
    },
    facilities: {
      free_wifi: { title: "واي فاي مجاني", desc: "إنترنت لاسلكي مجاني في الغرف والمناطق المشتركة." },
      air_conditioning: { title: "غرف مكيفة", desc: "تكييف هواء في جميع غرف وأجنحة الفندق." },
      private_bathroom: { title: "حمامات خاصة", desc: "حمام خاص نظيف ومجهز بلوازم الاستحمام." },
      reception_24h: { title: "استقبال 24 ساعة", desc: "فريق استقبال متواجد طوال اليوم لخدمة الضيوف." },
      daily_housekeeping: { title: "تنظيف يومي", desc: "خدمة تنظيف وتجهيز الغرف يومياً." },
      meals_drinks: { title: "مشروبات ووجبات", desc: "توفير خدمات المشروبات والوجبات حسب الطلب." },
      family_rooms: { title: "غرف وأجنحة عائلية", desc: "غرف ثلاثية ورباعية وجناح عائلي لخمسة أفراد." },
      central_location: { title: "موقع وسط البلد", desc: "في قلب أسوان وقريب من المحطة والخدمات." },
    },
    statuses: {
      new_request: "طلب جديد",
      under_review: "قيد المراجعة",
      available: "تمت الموافقة المبدئية",
      awaiting_deposit: "في انتظار العربون",
      deposit_received: "تم استلام العربون",
      confirmed: "حجز مؤكد",
      checked_in: "تم تسجيل الوصول",
      checked_out: "تم تسجيل المغادرة",
      cancelled: "ملغي",
      rejected: "مرفوض",
      completed: "مكتمل",
    },
    common: {
      checkIn: "تسجيل الوصول",
      checkOut: "تسجيل المغادرة",
      phone: "الهاتف",
      whatsapp: "واتساب",
      address: "العنوان",
      directions: "الاتجاهات",
      loading: "جاري التحميل...",
      errorGeneric: "حدث خطأ، يرجى المحاولة مرة أخرى.",
      save: "حفظ",
      cancel: "إلغاء",
      required: "مطلوب",
      replaceablePlaceholder: "صورة مؤقتة قابلة للاستبدال",
    },
    footer: {
      tagline:
        "فندق بوتيك عائلي في قلب وسط مدينة أسوان يقدم إقامة هادئة وضيافة مصرية صادقة.",
      quickLinks: "روابط سريعة",
      contactTitle: "التواصل والموقع",
      policiesTitle: "مواعيد الإقامة",
      copyright: "جميع الحقوق محفوظة © فندق الكيلاني أسوان.",
    },
  },
  en: {
    brandName: "KEYLANY HOTEL ASWAN",
    brandSubtitle: "Warm Egyptian hospitality in Downtown Aswan",
    nav: {
      home: "Home",
      about: "About Us",
      rooms: "Rooms & Suites",
      allocation: "Room Allocator",
      gallery: "Gallery",
      tours: "Tours & Transportation",
      services: "Hotel Services",
      location: "Location",
      contact: "Contact",
      bookNow: "Book Now",
      faq: "FAQ",
      admin: "Admin Portal",
    },
    hero: {
      eyebrow: "Downtown • Aswan, Egypt",
      title: "Boutique Comfort & Genuine Warmth in Downtown Aswan",
      subtitle:
        "Air-conditioned rooms with private bathrooms, 24-hour reception, and effortless access to Aswan's Nile Corniche, railway station, and Nubian heritage.",
      ctaPrimary: "Request a Booking",
      ctaSecondary: "Explore Rooms & Rates",
      placeholderNotice:
        "Replaceable architectural placeholders shown until official hotel photos are uploaded in Admin.",
    },
    nationality: {
      label: "Currency / Guest Category",
      promptTitle: "Guest Category & Currency",
      promptSubtitle:
        "Switch instantly between official Egyptian (EGP) and International (USD) rates.",
      egyptian: "Egyptian (EGP)",
      egyptianBadge: "EGP",
      international: "International (USD)",
      internationalBadge: "USD",
      currencyNotice: "Live seasonal rates per guest category.",
      selectToReveal: "Select guest category to view price",
    },
    home: {
      featuredRoomsTitle: "Rooms & Family Suites",
      featuredRoomsSubtitle:
        "Thoughtfully arranged rooms for solo travelers, couples, and families up to seven guests.",
      viewAllRooms: "View All Rooms",
      facilitiesTitle: "Verified Hotel Facilities",
      facilitiesSubtitle:
        "Essential comforts delivered reliably for a restful stay in Aswan.",
      toursHighlightTitle: "Tours & Transportation",
      toursHighlightSubtitle:
        "Private and shared excursions to Abu Simbel, Kom Ombo, Edfu, Nubian Museum, and airport or train station transfers.",
      exploreTours: "Explore Tours & Transfers",
      locationTitle: "Central Downtown Aswan Location",
      locationSubtitle:
        "25 El Keylany Street, New Street, next to El Keylany Shrine and opposite Dark Store, Downtown Aswan.",
      openMaps: "Open in Google Maps",
      workflowTitle: "Transparent Booking Verification Process",
      workflowSubtitle:
        "Submitting a request does not auto-confirm a reservation. Reception reviews room availability and guides you through deposit confirmation.",
    },
    rooms: {
      title: "Rooms & Suites",
      subtitle:
        "Select your guest category and dates of stay to inspect live database seasonal pricing.",
      perNight: "per night",
      upToGuests: "Up to",
      adults: "Adults",
      children: "Children",
      beds: "Bed Configuration",
      size: "Approx. Size",
      sqm: "m²",
      viewDetails: "Room Details",
      requestBooking: "Request This Room",
      amenitiesTitle: "Room Amenities",
      seasonalRatesTitle: "Seasonal Nightly Rates",
      noRooms: "No active rooms are currently available.",
      backToRooms: "Back to Rooms & Suites",
      availabilityNote:
        "Final availability is confirmed by our 24-hour reception team upon request review.",
    },
    booking: {
      title: "Request a Stay",
      subtitle:
        "Calculate your seasonal accommodation estimate and submit your booking request directly to reception via WhatsApp.",
      stepNationality: "1. Guest Category & Currency",
      stepStay: "2. Stay Dates & Room Selection",
      stepGuest: "3. Guest Contact Details",
      arrivalDate: "Arrival Date",
      departureDate: "Departure Date",
      adults: "Adults",
      children: "Children",
      roomsCount: "Number of Rooms",
      roomType: "Room Type",
      fullName: "Full Name",
      phone: "Phone / WhatsApp Number",
      emailOptional: "Email (Optional)",
      notes: "Additional Notes (arrival time, transfer needs, etc.)",
      summaryTitle: "Booking Request Summary",
      nightsLabel: "Nights",
      nightlyBreakdown: "Night-by-Night Rate Breakdown",
      avgPerNight: "Average per night",
      estimatedTotal: "Estimated Accommodation Total",
      currencyLabel: "Currency",
      submitButton: "Submit Request & Generate WhatsApp Message",
      submitting: "Submitting request...",
      successTitle: "Booking Request Recorded",
      successMessage:
        "Your request status is New Request. Send the pre-filled message on WhatsApp so reception can verify availability and send deposit instructions.",
      referenceCode: "Reference Code",
      openWhatsApp: "Continue to WhatsApp",
      whatsappHint:
        "Opens WhatsApp with your complete booking details pre-filled for reception.",
      processNoticeTitle: "Important Booking Terms",
      processNoticeBody:
        "Submitting a request does NOT confirm your reservation. Reservations become confirmed only after reception approves availability and verifies receipt of your deposit.",
      processSteps: [
        "1. Customer Request",
        "2. WhatsApp",
        "3. Reception Review",
        "4. Availability Approval",
        "5. Deposit",
        "6. Staff Verification",
        "7. Confirmed Booking",
      ],
      selectDatesHint: "Choose arrival and departure dates to view your nightly breakdown.",
      invalidDates: "Departure date must be after arrival date.",
      occupancyExceeded:
        "Total guests exceed the selected room capacity. Please increase the number of rooms or choose a larger suite.",
    },
    tours: {
      title: "TOURS & TRANSPORTATION",
      subtitle: "Discover Aswan and Beyond.",
      sightseeingTitle: "Sightseeing Tours",
      transfersTitle: "Transfers & Transportation",
      inquireWhatsApp: "Inquire via WhatsApp",
      catalogNote:
        "All excursions and transfers are coordinated through reception via WhatsApp.",
    },
    facilities: {
      free_wifi: { title: "Free Wi-Fi", desc: "Complimentary wireless internet across rooms and lobby." },
      air_conditioning: { title: "Air-Conditioned Rooms", desc: "Climate-controlled rooms for year-round Aswan comfort." },
      private_bathroom: { title: "Private Bathrooms", desc: "Clean en-suite bathrooms in guest accommodations." },
      reception_24h: { title: "24-Hour Reception", desc: "Round-the-clock front desk hospitality and assistance." },
      daily_housekeeping: { title: "Daily Housekeeping", desc: "Fresh linens and attentive daily room care." },
      meals_drinks: { title: "Drinks & Meal Services", desc: "Beverage and meal service available on request." },
      family_rooms: { title: "Family Rooms & Suites", desc: "Triple, Quadruple, and Five-Person Family Suites." },
      central_location: { title: "Central Downtown Location", desc: "Steps from New Street, markets, and Aswan Station." },
    },
    statuses: {
      new_request: "New Request (Pending)",
      under_review: "Under Review",
      available: "Approved (Available)",
      awaiting_deposit: "Awaiting Deposit",
      deposit_received: "Deposit Received",
      confirmed: "Confirmed",
      checked_in: "Checked In",
      checked_out: "Checked Out",
      cancelled: "Cancelled",
      rejected: "Rejected",
      completed: "Completed",
    },
    common: {
      checkIn: "Check-in",
      checkOut: "Check-out",
      phone: "Reception Phone",
      whatsapp: "WhatsApp",
      address: "Address",
      directions: "Directions",
      loading: "Loading...",
      errorGeneric: "Something went wrong. Please try again.",
      save: "Save",
      cancel: "Cancel",
      required: "Required",
      replaceablePlaceholder: "Replaceable Placeholder",
    },
    footer: {
      tagline:
        "Authentic downtown hospitality in Aswan, combining comfort, fair transparent rates, and personal service.",
      quickLinks: "Explore",
      contactTitle: "Reception & Location",
      policiesTitle: "Check-In & Policies",
      copyright: "© Keylany Hotel Aswan. All rights reserved.",
    },
  },
  de: {
    brandName: "KEYLANY HOTEL ASSUAN",
    brandSubtitle: "Ägyptische Gastfreundschaft im Zentrum von Assuan",
    nav: {
      home: "Startseite",
      about: "Über uns",
      rooms: "Zimmer & Suiten",
      allocation: "Zimmerrechner",
      gallery: "Galerie",
      tours: "Touren & Transfers",
      services: "Hotelservice",
      location: "Lage",
      contact: "Kontakt",
      bookNow: "Jetzt anfragen",
      faq: "FAQ",
      admin: "Admin-Bereich",
    },
    hero: {
      eyebrow: "Zentrum • Assuan, Ägypten",
      title: "Boutique-Komfort & herzliche Gastfreundschaft in Assuan",
      subtitle:
        "Klimatisierte Zimmer mit eigenem Bad, 24-Stunden-Rezeption und zentrale Lage nahe Nil-Corniche und Bahnhof.",
      ctaPrimary: "Buchung anfragen",
      ctaSecondary: "Zimmer & Preise",
      placeholderNotice:
        "Platzhalterbilder aktiv – offizielle Hotelfotos können im Admin-Bereich hochgeladen werden.",
    },
    nationality: {
      label: "Gästekategorie für Preisansicht wählen",
      promptTitle: "Gästekategorie auswählen",
      promptSubtitle:
        "Die Zimmerpreise richten sich nach der Gästekategorie (EGP für ägyptische Gäste, USD für internationale Gäste).",
      egyptian: "Ägyptischer Gast (EGP)",
      egyptianBadge: "Preise in EGP",
      international: "Internationaler Gast (USD)",
      internationalBadge: "Preise in USD",
      currencyNotice: "Preise werden pro Nacht nach Saison berechnet.",
      selectToReveal: "Gästekategorie wählen",
    },
    home: {
      featuredRoomsTitle: "Zimmer & Familiensuiten",
      featuredRoomsSubtitle:
        "Für Alleinreisende, Paare und Familien bis zu fünf Personen.",
      viewAllRooms: "Alle Zimmer ansehen",
      facilitiesTitle: "Ausstattung & Service",
      facilitiesSubtitle: "Verlässlicher Komfort für Ihren Aufenthalt in Assuan.",
      toursHighlightTitle: "Touren & Transfers",
      toursHighlightSubtitle:
        "Ausflüge nach Abu Simbel, Kom Ombo, Edfu sowie Flughafen- und Bahnhofstransfers.",
      exploreTours: "Touren & Preise ansehen",
      locationTitle: "Zentrale Lage in Assuan",
      locationSubtitle:
        "25 El Keylany Street, New Street, neben dem El-Keylany-Schrein, Zentrum von Assuan.",
      openMaps: "In Google Maps öffnen",
      workflowTitle: "Transparenter Buchungsablauf",
      workflowSubtitle:
        "Eine Anfrage bestätigt noch keine Buchung. Die Rezeption prüft die Verfügbarkeit und sendet Anzahlungsinformationen.",
    },
    rooms: {
      title: "Zimmer & Suiten",
      subtitle: "Wählen Sie Ihre Gästekategorie für aktuelle Saisonpreise.",
      perNight: "pro Nacht",
      upToGuests: "Bis zu",
      adults: "Erwachsene",
      children: "Kinder",
      beds: "Betten",
      size: "Größe ca.",
      sqm: "m²",
      viewDetails: "Zimmerdetails",
      requestBooking: "Dieses Zimmer anfragen",
      amenitiesTitle: "Zimmerausstattung",
      seasonalRatesTitle: "Saisonpreise pro Nacht",
      noRooms: "Derzeit sind keine Zimmer aktiv.",
      backToRooms: "Zurück zu den Zimmern",
      availabilityNote:
        "Die endgültige Verfügbarkeit wird von unserer 24-Stunden-Rezeption bestätigt.",
    },
    booking: {
      title: "Buchungsanfrage senden",
      subtitle:
        "Berechnen Sie die voraussichtlichen Kosten und senden Sie Ihre Anfrage per WhatsApp an die Rezeption.",
      stepNationality: "1. Gästekategorie & Währung",
      stepStay: "2. Reisedaten & Zimmer",
      stepGuest: "3. Kontaktdaten",
      arrivalDate: "Anreisedatum",
      departureDate: "Abreisedatum",
      adults: "Erwachsene",
      children: "Kinder",
      roomsCount: "Anzahl Zimmer",
      roomType: "Zimmertyp",
      fullName: "Vollständiger Name",
      phone: "Telefon / WhatsApp",
      emailOptional: "E-Mail (Optional)",
      notes: "Zusätzliche Hinweise",
      summaryTitle: "Zusammenfassung der Anfrage",
      nightsLabel: "Nächte",
      nightlyBreakdown: "Preisübersicht pro Nacht",
      avgPerNight: "Durchschnitt pro Nacht",
      estimatedTotal: "Geschätzter Gesamtpreis",
      currencyLabel: "Währung",
      submitButton: "Anfrage speichern & WhatsApp öffnen",
      submitting: "Wird gesendet...",
      successTitle: "Anfrage gespeichert",
      successMessage:
        "Status: Neue Anfrage. Bitte senden Sie die vorbereitete WhatsApp-Nachricht an unsere Rezeption.",
      referenceCode: "Referenzcode",
      openWhatsApp: "Mit WhatsApp fortfahren",
      whatsappHint: "Öffnet WhatsApp mit allen vorausgefüllten Reisedaten.",
      processNoticeTitle: "Wichtiger Hinweis",
      processNoticeBody:
        "Eine Anfrage ist keine sofortige Bestätigung. Erst nach Prüfung der Verfügbarkeit und Verifizierung der Anzahlung ist die Buchung bestätigt.",
      processSteps: [
        "1. Kundenanfrage",
        "2. WhatsApp",
        "3. Rezeptionsprüfung",
        "4. Verfügbarkeit",
        "5. Anzahlung",
        "6. Bestätigung durch Personal",
        "7. Bestätigt",
      ],
      selectDatesHint: "Bitte An- und Abreisedatum wählen.",
      invalidDates: "Das Abreisedatum muss nach dem Anreisedatum liegen.",
      occupancyExceeded:
        "Die Gästezahl überschreitet die Zimmerkapazität.",
    },
    tours: {
      title: "TOUREN & TRANSFERS",
      subtitle: "Entdecken Sie Assuan und Umgebung.",
      sightseeingTitle: "Besichtigungstouren",
      transfersTitle: "Transfers & Fahrten",
      inquireWhatsApp: "Per WhatsApp anfragen",
      catalogNote:
        "Alle Touren und Transfers werden direkt über die Rezeption per WhatsApp koordiniert.",
    },
    facilities: {
      free_wifi: { title: "Kostenloses WLAN", desc: "WLAN in allen Zimmern und öffentlichen Bereichen." },
      air_conditioning: { title: "Klimaanlage", desc: "Klimatisierte Zimmer für angenehme Temperaturen." },
      private_bathroom: { title: "Eigenes Bad", desc: "Saubere private Badezimmer in den Zimmern." },
      reception_24h: { title: "24-Stunden-Rezeption", desc: "Rund um die Uhr besetzter Empfang." },
      daily_housekeeping: { title: "Tägliche Reinigung", desc: "Täglicher Reinigungsservice." },
      meals_drinks: { title: "Getränke & Mahlzeiten", desc: "Getränke- und Speiseservice auf Anfrage." },
      family_rooms: { title: "Familienzimmer & Suiten", desc: "Dreibett-, Vierbett- und 5-Personen-Familiensuite." },
      central_location: { title: "Zentrale Lage", desc: "Im Herzen von Assuan, nahe Bahnhof." },
    },
    statuses: {
      new_request: "Neue Anfrage",
      under_review: "In Prüfung",
      available: "Verfügbar",
      awaiting_deposit: "Wartet auf Anzahlung",
      deposit_received: "Anzahlung erhalten",
      confirmed: "Bestätigt",
      checked_in: "Eingecheckt",
      checked_out: "Ausgecheckt",
      cancelled: "Storniert",
      rejected: "Abgelehnt",
      completed: "Abgeschlossen",
    },
    common: {
      checkIn: "Check-in",
      checkOut: "Check-out",
      phone: "Telefon",
      whatsapp: "WhatsApp",
      address: "Adresse",
      directions: "Route",
      loading: "Wird geladen...",
      errorGeneric: "Ein Fehler ist aufgetreten.",
      save: "Speichern",
      cancel: "Abbrechen",
      required: "Erforderlich",
      replaceablePlaceholder: "Ersetzbarer Platzhalter",
    },
    footer: {
      tagline:
        "Herzliche Gastfreundschaft im Herzen von Assuan mit transparenten Preisen.",
      quickLinks: "Navigation",
      contactTitle: "Kontakt & Standort",
      policiesTitle: "Zeiten",
      copyright: "© Keylany Hotel Aswan. Alle Rechte vorbehalten.",
    },
  },
  fr: {
    brandName: "KEYLANY HOTEL ASSOUAN",
    brandSubtitle: "Hospitalité égyptienne au cœur du centre-ville d'Assouan",
    nav: {
      home: "Accueil",
      about: "À propos",
      rooms: "Chambres & Suites",
      allocation: "Répartiteur",
      gallery: "Galerie",
      tours: "Excursions & Transferts",
      services: "Services",
      location: "Emplacement",
      contact: "Contact",
      bookNow: "Réserver",
      faq: "FAQ",
      admin: "Administration",
    },
    hero: {
      eyebrow: "Centre-ville • Assouan, Égypte",
      title: "Confort boutique et accueil chaleureux au cœur d'Assouan",
      subtitle:
        "Chambres climatisées avec salle de bain privative, réception 24h/24 et accès immédiat à la gare et aux marchés d'Assouan.",
      ctaPrimary: "Demander une réservation",
      ctaSecondary: "Voir les chambres",
      placeholderNotice:
        "Visuels temporaires remplaçables – téléversez les photos officielles depuis l'espace Admin.",
    },
    nationality: {
      label: "Sélectionnez votre catégorie pour voir les tarifs",
      promptTitle: "Catégorie de voyageur",
      promptSubtitle:
        "Les tarifs s'affichent en EGP pour les résidents égyptiens et en USD pour les visiteurs internationaux, sans conversion automatique.",
      egyptian: "Client Égyptien (EGP)",
      egyptianBadge: "Tarifs en EGP",
      international: "Client International (USD)",
      internationalBadge: "Tarifs en USD",
      currencyNotice: "Calcul exact nuit par nuit selon la saison.",
      selectToReveal: "Choisir la catégorie",
    },
    home: {
      featuredRoomsTitle: "Chambres & Suites Familiales",
      featuredRoomsSubtitle:
        "Des hébergements adaptés aux voyageurs en solo, couples et familles jusqu'à 5 personnes.",
      viewAllRooms: "Toutes les chambres",
      facilitiesTitle: "Services & Équipements vérifiés",
      facilitiesSubtitle: "L'essentiel d'un séjour serein à Assouan.",
      toursHighlightTitle: "Excursions & Transferts",
      toursHighlightSubtitle:
        "Abou Simbel, Kôm Ombo, Edfou, Musée de la Nubie et transferts aéroport ou gare.",
      exploreTours: "Voir excursions et tarifs",
      locationTitle: "Emplacement central à Assouan",
      locationSubtitle:
        "25 rue El Keylany, New Street, près du sanctuaire El Keylany, centre-ville d'Assouan.",
      openMaps: "Ouvrir Google Maps",
      workflowTitle: "Processus de réservation transparent",
      workflowSubtitle:
        "L'envoi d'une demande ne confirme pas le séjour. La réception vérifie la disponibilité puis valide l'acompte.",
    },
    rooms: {
      title: "Chambres & Suites",
      subtitle: "Sélectionnez votre catégorie pour consulter les tarifs saisonniers.",
      perNight: "par nuit",
      upToGuests: "Jusqu'à",
      adults: "Adultes",
      children: "Enfants",
      beds: "Literie",
      size: "Superficie env.",
      sqm: "m²",
      viewDetails: "Détails",
      requestBooking: "Demander cette chambre",
      amenitiesTitle: "Équipements",
      seasonalRatesTitle: "Tarifs saisonniers par nuit",
      noRooms: "Aucune chambre active actuellement.",
      backToRooms: "Retour aux chambres",
      availabilityNote:
        "La disponibilité finale est confirmée par notre réception 24h/24.",
    },
    booking: {
      title: "Demande de réservation",
      subtitle:
        "Calculez votre estimation saisonnière et envoyez votre demande via WhatsApp à la réception.",
      stepNationality: "1. Catégorie & Devise",
      stepStay: "2. Dates & Chambre",
      stepGuest: "3. Coordonnées",
      arrivalDate: "Date d'arrivée",
      departureDate: "Date de départ",
      adults: "Adultes",
      children: "Enfants",
      roomsCount: "Nombre de chambres",
      roomType: "Type de chambre",
      fullName: "Nom complet",
      phone: "Téléphone / WhatsApp",
      emailOptional: "E-mail (Optionnel)",
      notes: "Notes supplémentaires",
      summaryTitle: "Résumé de votre demande",
      nightsLabel: "Nuits",
      nightlyBreakdown: "Détail par nuit",
      avgPerNight: "Tarif moyen / nuit",
      estimatedTotal: "Total estimé du séjour",
      currencyLabel: "Devise",
      submitButton: "Envoyer la demande & ouvrir WhatsApp",
      submitting: "Envoi en cours...",
      successTitle: "Demande enregistrée",
      successMessage:
        "Statut : Nouvelle demande. Envoyez le message WhatsApp pré-rempli à la réception pour vérifier la disponibilité.",
      referenceCode: "Référence",
      openWhatsApp: "Ouvrir WhatsApp",
      whatsappHint: "Ouvre WhatsApp avec les détails de votre séjour.",
      processNoticeTitle: "Conditions de réservation",
      processNoticeBody:
        "Cette demande ne confirme pas la réservation. La confirmation intervient uniquement après validation par la réception et vérification de l'acompte.",
      processSteps: [
        "1. Demande client",
        "2. WhatsApp",
        "3. Étude réception",
        "4. Disponibilité",
        "5. Acompte",
        "6. Vérification",
        "7. Confirmée",
      ],
      selectDatesHint: "Sélectionnez vos dates pour voir le détail par nuit.",
      invalidDates: "La date de départ doit suivre la date d'arrivée.",
      occupancyExceeded:
        "Le nombre d'occupants dépasse la capacité de cette sélection.",
    },
    tours: {
      title: "EXCURSIONS & TRANSFERTS",
      subtitle: "Découvrez Assouan et ses merveilles.",
      sightseeingTitle: "Visites & Excursions",
      transfersTitle: "Transferts & Transport",
      inquireWhatsApp: "Demander sur WhatsApp",
      catalogNote:
        "Toutes les excursions sont coordonnées avec la réception via WhatsApp.",
    },
    facilities: {
      free_wifi: { title: "Wi-Fi gratuit", desc: "Connexion sans fil gratuite." },
      air_conditioning: { title: "Chambres climatisées", desc: "Climatisation dans toutes les chambres." },
      private_bathroom: { title: "Salle de bain privée", desc: "Salles de bain privatives équipées." },
      reception_24h: { title: "Réception 24h/24", desc: "Accueil permanent jour et nuit." },
      daily_housekeeping: { title: "Ménage quotidien", desc: "Entretien quotidien des chambres." },
      meals_drinks: { title: "Boissons et repas", desc: "Service de boissons et repas." },
      family_rooms: { title: "Chambres familiales", desc: "Chambres triples, quadruples et suite 5 personnes." },
      central_location: { title: "Emplacement central", desc: "En plein centre-ville d'Assouan." },
    },
    statuses: {
      new_request: "Nouvelle demande",
      under_review: "En cours d'examen",
      available: "Disponible",
      awaiting_deposit: "Attente d'acompte",
      deposit_received: "Acompte reçu",
      confirmed: "Confirmée",
      checked_in: "Arrivé (Check-in)",
      checked_out: "Parti (Check-out)",
      cancelled: "Annulée",
      rejected: "Refusée",
      completed: "Terminée",
    },
    common: {
      checkIn: "Arrivée",
      checkOut: "Départ",
      phone: "Téléphone",
      whatsapp: "WhatsApp",
      address: "Adresse",
      directions: "Itinéraire",
      loading: "Chargement...",
      errorGeneric: "Une erreur est survenue.",
      save: "Enregistrer",
      cancel: "Annuler",
      required: "Requis",
      replaceablePlaceholder: "Aperçu remplaçable",
    },
    footer: {
      tagline:
        "Accueil authentique au centre d'Assouan avec tarification transparente et service attentif.",
      quickLinks: "Navigation",
      contactTitle: "Contact & Adresse",
      policiesTitle: "Horaires",
      copyright: "© Keylany Hotel Aswan. Tous droits réservés.",
    },
  },
  zh: {
    brandName: "阿斯旺凯拉尼酒店",
    brandSubtitle: "阿斯旺市中心的温暖埃及待客之道",
    nav: {
      home: "首页",
      about: "关于酒店",
      rooms: "客房与套房",
      allocation: "智能分房",
      gallery: "酒店图库",
      tours: "观光游览与接送",
      services: "酒店设施",
      location: "酒店位置",
      contact: "联系我们",
      bookNow: "立即申请预订",
      faq: "常见问题",
      admin: "管理后台",
    },
    hero: {
      eyebrow: "市中心 • 埃及阿斯旺",
      title: "阿斯旺市中心的舒适精品住宿体验",
      subtitle:
        "配备空调和独立卫浴的客房、24 小时前台服务，步行即可便捷前往市中心街道与阿斯旺火车站。",
      ctaPrimary: "提交预订申请",
      ctaSecondary: "浏览房型与价格",
      placeholderNotice:
        "当前展示为可替换占位图，酒店管理人员可在管理后台上传实拍照片。",
    },
    nationality: {
      label: "选择宾客类别以查看对应报价",
      promptTitle: "请选择宾客国籍类别",
      promptSubtitle:
        "埃及宾客使用埃及镑 (EGP)，国际宾客使用美元 (USD)。系统绝不自动换算或混用货币。",
      egyptian: "埃及宾客 (EGP)",
      egyptianBadge: "埃及镑报价",
      international: "国际 / 非埃及宾客 (USD)",
      internationalBadge: "美元报价",
      currencyNotice: "系统按实际入住的每一晚所属季节精确计算房费。",
      selectToReveal: "请先选择宾客类别查看价格",
    },
    home: {
      featuredRoomsTitle: "客房与家庭套房",
      featuredRoomsSubtitle:
        "涵盖单人间、双人间、三人间、四人间及最多可住 5 人的家庭套房。",
      viewAllRooms: "查看全部房型",
      facilitiesTitle: "酒店认证设施",
      facilitiesSubtitle: "为您提供可靠、整洁、贴心的阿斯旺市中心住宿保障。",
      toursHighlightTitle: "观光游览与交通接送",
      toursHighlightSubtitle:
        "提供阿布辛贝、康翁波、埃德富神庙游览以及卢克索、赫尔格达、机场与火车站接送。",
      exploreTours: "查看行程与价格",
      locationTitle: "阿斯旺市中心便利位置",
      locationSubtitle:
        "25 El Keylany Street, New Street, next to El Keylany Shrine, Downtown Aswan, Egypt.",
      openMaps: "在 Google 地图中打开",
      workflowTitle: "透明的人工核实预订流程",
      workflowSubtitle:
        "提交预订申请不会自动确认房间；前台核实房态后将发送定金说明，确认到账后即正式锁定预订。",
    },
    rooms: {
      title: "客房与套房",
      subtitle: "选择宾客类别与入住日期，实时查看数据库中的分季房价。",
      perNight: "每晚",
      upToGuests: "最多可住",
      adults: "成人",
      children: "儿童",
      beds: "床型配置",
      size: "约面积",
      sqm: "平方米",
      viewDetails: "查看详情",
      requestBooking: "申请预订此房型",
      amenitiesTitle: "客房设施",
      seasonalRatesTitle: "分季每晚价格",
      noRooms: "暂无可展示的房型。",
      backToRooms: "返回房型列表",
      availabilityNote: "最终房态由 24 小时前台在审核申请后确认。",
    },
    booking: {
      title: "提交住宿预订申请",
      subtitle: "查看分晚价格明细，并通过 WhatsApp 将您的预订申请直接发送至酒店前台。",
      stepNationality: "1. 宾客类别与币种",
      stepStay: "2. 入住日期与房型",
      stepGuest: "3. 联系信息",
      arrivalDate: "入住日期",
      departureDate: "退房日期",
      adults: "成人人数",
      children: "儿童人数",
      roomsCount: "预订间数",
      roomType: "选择房型",
      fullName: "宾客姓名",
      phone: "联系电话 / WhatsApp",
      emailOptional: "电子邮箱（选填）",
      notes: "备注信息（预计抵达时间、接送需求等）",
      summaryTitle: "预订申请摘要",
      nightsLabel: "入住晚数",
      nightlyBreakdown: "每日价格明细",
      avgPerNight: "平均每晚",
      estimatedTotal: "预计住宿总价",
      currencyLabel: "结算币种",
      submitButton: "提交申请并生成 WhatsApp 消息",
      submitting: "正在提交...",
      successTitle: "预订申请已记录",
      successMessage:
        "当前状态：新申请。请点击下方按钮发送预填好的 WhatsApp 消息给前台，工作人员将核实房态并告知定金方式。",
      referenceCode: "申请编号",
      openWhatsApp: "立即前往 WhatsApp 发送",
      whatsappHint: "将打开 WhatsApp 并自动填入完整预订详情。",
      processNoticeTitle: "预订重要说明",
      processNoticeBody:
        "提交申请并不代表预订已自动确认。只有在酒店前台核实房态、批准申请并确认收到定金后，预订才正式生效。",
      processSteps: [
        "1. 宾客提交申请",
        "2. WhatsApp 沟通",
        "3. 前台审核",
        "4. 批准房态",
        "5. 支付定金",
        "6. 员工核实",
        "7. 正式确认",
      ],
      selectDatesHint: "请选择入住与退房日期以计算分晚费用。",
      invalidDates: "退房日期必须晚于入住日期。",
      occupancyExceeded: "宾客人数超过所选房间容纳上限，请增加间数或更换更大的家庭套房。",
    },
    tours: {
      title: "观光游览与交通接送",
      subtitle: "探索阿斯旺及周边古迹",
      sightseeingTitle: "景点观光游览",
      transfersTitle: "接送与专车交通",
      inquireWhatsApp: "通过 WhatsApp 咨询",
      catalogNote: "所有游览及接送服务均通过酒店前台经 WhatsApp 协调确认。",
    },
    facilities: {
      free_wifi: { title: "免费 Wi-Fi", desc: "客房及公共区域提供免费无线网络。" },
      air_conditioning: { title: "空调客房", desc: "全房型配备制冷空调。" },
      private_bathroom: { title: "独立卫浴", desc: "客房配备干净独立的私人卫生间。" },
      reception_24h: { title: "24 小时前台", desc: "全天候前台接待与旅游协助。" },
      daily_housekeeping: { title: "每日客房清洁", desc: "每天提供整洁的客房打扫服务。" },
      meals_drinks: { title: "餐饮与饮品服务", desc: "按需提供饮品及餐食服务。" },
      family_rooms: { title: "家庭房与套房", desc: "提供三人间、四人间及五人家庭套房。" },
      central_location: { title: "市中心黄金地段", desc: "位于阿斯旺市中心，出行便利。" },
    },
    statuses: {
      new_request: "新申请",
      under_review: "审核中",
      available: "有房可订",
      awaiting_deposit: "等待定金",
      deposit_received: "已收定金",
      confirmed: "已确认",
      checked_in: "已入住",
      checked_out: "已退房",
      cancelled: "已取消",
      rejected: "已拒绝",
      completed: "已完成",
    },
    common: {
      checkIn: "入住时间",
      checkOut: "退房时间",
      phone: "前台电话",
      whatsapp: "WhatsApp",
      address: "酒店地址",
      directions: "导航路线",
      loading: "加载中...",
      errorGeneric: "操作失败，请稍后重试。",
      save: "保存",
      cancel: "取消",
      required: "必填",
      replaceablePlaceholder: "可替换占位图",
    },
    footer: {
      tagline: "位于阿斯旺市中心的温馨酒店，以透明的价格和真诚的服务迎接世界各地宾客。",
      quickLinks: "快速导航",
      contactTitle: "联系与位置",
      policiesTitle: "入住政策",
      copyright: "© Keylany Hotel Aswan 版权所有。",
    },
  },
};
