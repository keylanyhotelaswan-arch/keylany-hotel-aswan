import { ES_TRANSLATIONS, IT_TRANSLATIONS } from "./european-locales";
import {
  DE_TRANSLATIONS,
  FR_TRANSLATIONS,
  JA_TRANSLATIONS,
  RU_TRANSLATIONS,
  ZH_TRANSLATIONS,
} from "./global-locales";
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
      title: "ملاذك الهادئ في قلب أسوان.. حيث تلتقي أصالة الضيافة براحة الإقامة",
      subtitle:
        "استمتع بإقامة استثنائية في غرف مكيفة وعصرية بحمامات خاصة، مع خدمة استقبال تعمل على مدار 24 ساعة لراحتك، وعلى بُعد خطوات معدودة من كورنيش النيل، معالم وسط البلد، ومحطة قطار أسوان.",
      ctaPrimary: "احجز الآن",
      ctaSecondary: "استكشف الغرف والأسعار",
      placeholderNotice:
        "صور حقيقية 100% لغرف ومرافق فندق الكيلاني بأسوان.",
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
      title: "Your Serene Sanctuary in the Heart of Aswan.. Where Authentic Hospitality Meets Modern Comfort",
      subtitle:
        "Enjoy an exceptional stay in modern air-conditioned rooms with private bathrooms and 24-hour reception at your service, just steps from the Nile Corniche, downtown landmarks, and Aswan Railway Station.",
      ctaPrimary: "Book Now",
      ctaSecondary: "Explore Rooms & Rates",
      placeholderNotice:
        "100% authentic unedited photographs of Keylany Hotel Aswan.",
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
  it: IT_TRANSLATIONS,
  es: ES_TRANSLATIONS,
  fr: FR_TRANSLATIONS,
  de: DE_TRANSLATIONS,
  ru: RU_TRANSLATIONS,
  zh: ZH_TRANSLATIONS,
  ja: JA_TRANSLATIONS,
};
