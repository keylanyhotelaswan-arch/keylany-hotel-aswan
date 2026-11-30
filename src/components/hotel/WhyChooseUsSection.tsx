import React from "react";
import {
  AirVent,
  Clock,
  HeartHandshake,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
  Wifi,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import type { Locale } from "@/types/hotel";

interface FeatureCard {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  description: string;
}

export function WhyChooseUsSection({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";

  const title = isAr
    ? "كل ما تحتاجه لإقامة مريحة في أسوان"
    : "Everything You Need for a Comfortable Stay in Aswan";

  const subtitle = isAr
    ? "نجمع بين الموقع الاستراتيجي في وسط البلد وأصالة الضيافة النوبية والخدمات الفندقية العصرية لتنعم بإقامة مميزة."
    : "Combining prime downtown convenience, warm Nubian hospitality, and modern essentials for an unforgettable journey.";

  const eyebrow = isAr ? "لماذا تختار فندق الكيلاني؟" : "Why Choose Keylany Hotel?";

  const features: FeatureCard[] = isAr
    ? [
        {
          icon: MapPin,
          title: "موقع مركزي في قلب أسوان",
          description:
            "في الشارع الجديد بوسط البلد، على بُعد دقائق سيراً من السوق السياحي وكورنيش النيل ومحطة القطار.",
        },
        {
          icon: Clock,
          title: "استقبال 24 ساعة",
          description:
            "فريق عمل ودود ومحترف على مدار الساعة لمساعدتك في تسجيل الوصول والاستفسارات وتلبية احتياجاتك.",
        },
        {
          icon: AirVent,
          title: "غرف مكيفة بالكامل",
          description:
            "أجهزة تكييف حديثة تضمن لك جواً لطيفاً ومنعشاً بعد جولاتك السياحية في أجواء أسوان المشمسة.",
        },
        {
          icon: ShieldCheck,
          title: "حمامات خاصة لكل غرفة",
          description:
            "خصوصية تامة مع حمام خاص ومجهز بمياه ساخنة ولوازم الاستحمام الأساسية في كل غرفة وجناح.",
        },
        {
          icon: Wifi,
          title: "واي فاي مجاني سريع",
          description:
            "اتصال إنترنت لا سلكي مجاني عالي السرعة متوفر في جميع الغرف والمناطق العامة بالفندق.",
        },
        {
          icon: Sparkles,
          title: "نظافة يومية معتمدة",
          description:
            "خدمة تنظيف وتطهير يومية للغرف والأسرة لضمان أعلى معايير الراحة والصحة لضيوفنا.",
        },
        {
          icon: HeartHandshake,
          title: "خدمة ودودة وضيافة أصيلة",
          description:
            "كرم الضيافة المصري والنوبي الأصيل، حيث نشعرك بأنك بين أهلك مع نصائح محلية قيّمة لزيارة المعالم.",
        },
        {
          icon: Users,
          title: "إقامة مناسبة للأفراد والعائلات",
          description:
            "خيارات مرنة تشمل غرف لارج بيد فردية ومزدوجة وأجنحة عائلية واسعة تستوعب حتى 7 أفراد.",
        },
      ]
    : [
        {
          icon: MapPin,
          title: "Central Downtown Aswan Location",
          description:
            "On Al-Share' Al-Jadeed in Downtown, steps away from the Tourist Souk, Nile Corniche, and Railway Station.",
        },
        {
          icon: Clock,
          title: "24/7 Front Desk Reception",
          description:
            "Warm, attentive team available around the clock for seamless check-in, concierge assistance, and tour tips.",
        },
        {
          icon: AirVent,
          title: "Individually Air-Conditioned Rooms",
          description:
            "Reliable modern climate control ensuring cool, refreshing comfort after exploring sunny Upper Egypt.",
        },
        {
          icon: ShieldCheck,
          title: "Private En-Suite Bathrooms",
          description:
            "Complete privacy with dedicated hot showers and essential amenities in every single room and suite.",
        },
        {
          icon: Wifi,
          title: "Free High-Speed Wi-Fi",
          description:
            "Complimentary wireless internet coverage throughout all guest rooms, reception, and shared lounge areas.",
        },
        {
          icon: Sparkles,
          title: "Daily Housekeeping Care",
          description:
            "Rigorous daily cleaning and linen refreshment upholding high hospitality standards for your wellness.",
        },
        {
          icon: HeartHandshake,
          title: "Warm Authentic Hospitality",
          description:
            "Genuine Egyptian and Nubian warmth, treating every traveler like family with trustworthy local excursion advice.",
        },
        {
          icon: Users,
          title: "Solo, Couple & Family Suites",
          description:
            "Flexible room types ranging from Large Bed rooms to spacious family suites accommodating up to 7 guests.",
        },
      ];

  return (
    <section
      id="why-choose-us"
      className="section-padding bg-gradient-to-b from-white via-sand-50/60 to-sand-50 border-t border-sand-200"
    >
      <div className="container-hotel space-y-12">
        <SectionHeading
          align="center"
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <ScrollReveal key={item.title} delayMs={Math.min(idx * 60, 300)}>
                <div className="card-hotel group h-full flex flex-col justify-between p-6 transition-all duration-200 hover:-translate-y-1 hover:border-gold-400 hover:shadow-elevated">
                  <div className="space-y-3.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-900 text-gold-400 shadow-sm transition-transform duration-200 group-hover:scale-105 group-hover:bg-gold-500 group-hover:text-navy-950">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-navy-900">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-sm leading-relaxed text-charcoal-700">
                      {item.description}
                    </p>
                  </div>
                </div>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
