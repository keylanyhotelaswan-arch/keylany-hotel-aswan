import React from "react";
import { Star } from "lucide-react";
import { ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import { pickLocalized } from "@/features/localization/dictionary";
import type { GuestReview, Locale } from "@/types/hotel";

export function GuestReviewsSection({
  reviews,
  locale,
}: {
  reviews: GuestReview[];
  locale: Locale;
}) {
  if (reviews.length === 0) return null;

  const eyebrow =
    locale === "ar"
      ? "آراء ضيوفنا"
      : locale === "it"
        ? "Recensioni Ospiti"
        : locale === "es"
          ? "Opiniones"
          : "Guest Voices";
  const title =
    locale === "ar"
      ? "تقييمات نزلاء فندق الكيلاني"
      : locale === "it"
        ? "Esperienze Verificate dei Nostri Ospiti"
        : locale === "es"
          ? "Experiencias Verificadas de Huéspedes"
          : "Verified Guest Experiences";
  const subtitle =
    locale === "ar"
      ? "تجارب وانطباعات حقيقية لنزلائنا في وسط مدينة أسوان."
      : locale === "it"
        ? "Feedback autentici di chi ha soggiornato nel cuore di Assuan."
        : locale === "es"
          ? "Comentarios reales de huéspedes que se alojaron en el centro de Asuán."
          : "Genuine feedback from guests who stayed with us in Downtown Aswan.";

  return (
    <section className="section-padding bg-sand-50 border-t border-sand-200">
      <div className="container-hotel space-y-10">
        <SectionHeading
          align="center"
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
        />
        <div className="grid gap-6 md:grid-cols-3">
          {reviews.slice(0, 6).map((rev, idx) => (
            <ScrollReveal key={rev.id} delayMs={idx * 70}>
              <article className="card-hotel h-full p-6 space-y-3 hover:-translate-y-1 hover:border-gold-300 hover:shadow-elevated">
                <div className="flex items-center gap-1 text-gold-500">
                  {Array.from({ length: rev.rating }, (_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm leading-relaxed text-charcoal-700">
                  “{pickLocalized(rev.comment, locale)}”
                </p>
                <div className="pt-2 border-t border-sand-200 text-xs">
                  <strong className="text-navy-900">{rev.guestName}</strong> ·{" "}
                  <span className="text-slate-500">{rev.guestCountry}</span>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
