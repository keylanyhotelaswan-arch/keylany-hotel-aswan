import React from "react";
import {
  BedDouble,
  Car,
  Clock,
  Coffee,
  Compass,
  Headphones,
  Luggage,
  Sparkles,
} from "lucide-react";
import { ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import type { Locale } from "@/types/hotel";

interface ServiceGroup {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  items: string[];
}

export function HotelServicesSection({ locale }: { locale: Locale }) {
  const isAr = locale === "ar";

  const eyebrow = isAr ? "الخدمات والمرافق المتكاملة" : "Hotel Services & Amenities";
  const title = isAr
    ? "خدمات فندقية متكاملة لراحتك على مدار الساعة"
    : "Comprehensive Hospitality Services for Your Comfort";
  const subtitle = isAr
    ? "نحرص على تلبية كافة متطلبات إقامتك ورحلاتك في أسوان بعناية واحترافية عالية."
    : "Delivering attentive guest services, excursion logistics, and daily comfort throughout your Aswan journey.";

  const groups: ServiceGroup[] = isAr
    ? [
        {
          icon: BedDouble,
          title: "خدمات الغرف والراحة",
          items: [
            "تكييف هواء بتحكم فردي في جميع الغرف",
            "أسرّة مريحة ومراتب فندقية عالية الجودة",
            "حمامات خاصة مجهزة بمياه ساخنة مستمرة",
            "خزانة ملابس ومساحات تخزين واسعة",
          ],
        },
        {
          icon: Clock,
          title: "خدمات الاستقبال والاستعلامات",
          items: [
            "مكتب استقبال يعمل 24 ساعة يومياً",
            "تسجيل دخول وخروج سريع ومرن",
            "إرشادات ومعلومات سياحية حول أسوان",
            "تنسيق الدفع نقداً بالجنيه أو الدولار",
          ],
        },
        {
          icon: Sparkles,
          title: "خدمات النظافة والتعقيم",
          items: [
            "تنظيف وتطهير يومي دوري للغرف",
            "تغيير المفارش والمناشف الفندقية بانتظام",
            "عناية بالحمامات والتهوية الصحية",
            "معايير نظافة فندقية عالية ومستمرة",
          ],
        },
        {
          icon: Coffee,
          title: "الضيافة والمشروبات",
          items: [
            "مشروبات ساخنة ومياه معبأة عند الطلب",
            "خدمة الشاي والقهوة في بهو الاستقبال",
            "قرب مباشر من أفضل مطاعم ومقاهي وسط البلد",
            "توصيات يومية بأفضل المأكولات النوبية والمصرية",
          ],
        },
        {
          icon: Headphones,
          title: "مساعدة النزلاء والأمتعة",
          items: [
            "خدمة حفظ الأمتعة قبل الدخول وبعد المغادرة",
            "دعم مباشر عبر واتساب الاستقبال طوال اليوم",
            "مساعدة في حمل الحقائب للغرف",
            "استجابة فورية لأي طلبات خاصة للنزلاء",
          ],
        },
        {
          icon: Compass,
          title: "تنظيم الرحلات والتنقلات",
          items: [
            "حجز رحلات أبو سمبل ومعبد فيلة والسد العالي",
            "تنظيم جولات الفلوكة النيلية وقرية غرب سهيل",
            "توفير سيارات خاصة لنقل المطار ومحطة القطار",
            "مرشدين محليين موثوقين بأسعار معلنة",
          ],
        },
      ]
    : [
        {
          icon: BedDouble,
          title: "Room Essentials & Comfort",
          items: [
            "Individually controlled air conditioning in all rooms",
            "Plush hotel-grade mattresses with crisp cotton linens",
            "En-suite private bathrooms with hot shower water",
            "Wardrobes and dedicated luggage storage space",
          ],
        },
        {
          icon: Clock,
          title: "24-Hour Front Desk & Concierge",
          items: [
            "Front desk staffed around the clock, 7 days a week",
            "Smooth and flexible check-in and check-out care",
            "Local tourist tips and orientation across Aswan",
            "Payment support in Egyptian Pounds (EGP) and USD",
          ],
        },
        {
          icon: Sparkles,
          title: "Housekeeping & Hygiene",
          items: [
            "Rigorous daily cleaning and sanitation routines",
            "Regular towel and bed linen refreshments",
            "Fresh bathroom amenities and optimal ventilation",
            "Strict attention to cleanliness and guest health",
          ],
        },
        {
          icon: Coffee,
          title: "Hospitality & Beverages",
          items: [
            "Hot tea and coffee available in the reception lounge",
            "Complimentary hospitality guidance upon arrival",
            "Immediate walking access to downtown restaurants and cafes",
            "Curated recommendations for authentic Nubian cuisine",
          ],
        },
        {
          icon: Luggage,
          title: "Guest Assistance & Luggage Storage",
          items: [
            "Secure luggage holding before check-in & after check-out",
            "24/7 direct WhatsApp concierge connection",
            "Luggage porter support to guest rooms",
            "Prompt attention to bespoke guest requests",
          ],
        },
        {
          icon: Car,
          title: "Tours, Transfers & Nile Trips",
          items: [
            "Direct excursions to Abu Simbel, Philae & High Dam",
            "Traditional Nile Felucca sailing & Nubian Village visits",
            "Private A/C transfers to Aswan Airport and Station",
            "Trusted local licensed drivers at transparent rates",
          ],
        },
      ];

  return (
    <section
      id="services"
      className="section-padding bg-sand-100 border-t border-sand-200"
    >
      <div className="container-hotel space-y-12">
        <SectionHeading
          align="center"
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
        />

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group, idx) => {
            const Icon = group.icon;
            return (
              <ScrollReveal key={group.title} delayMs={Math.min(idx * 70, 350)}>
                <div className="card-hotel h-full flex flex-col justify-between p-6 sm:p-7 transition-all duration-200 hover:-translate-y-1 hover:border-gold-400 hover:shadow-elevated">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-900 text-gold-400 shadow-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="font-serif text-lg sm:text-xl font-bold text-navy-900">
                        {group.title}
                      </h3>
                    </div>

                    <ul className="space-y-2.5 pt-2 text-xs sm:text-sm text-charcoal-700">
                      {group.items.map((it) => (
                        <li key={it} className="flex items-start gap-2">
                          <span className="mt-1 h-1.5 w-1.5 rounded-full bg-gold-600 shrink-0" />
                          <span className="leading-relaxed">{it}</span>
                        </li>
                      ))}
                    </ul>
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
