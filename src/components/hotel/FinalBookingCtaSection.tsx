import React from "react";
import Link from "next/link";
import {
  CalendarDays,
  ExternalLink,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { OFFICIAL_BOOKING_COM_URL } from "@/config/hotel";
import type { HotelProfileSettings, Locale } from "@/types/hotel";

export function FinalBookingCtaSection({
  locale,
  profile,
}: {
  locale: Locale;
  profile: HotelProfileSettings;
}) {
  const isAr = locale === "ar";
  const receptionPhone = "01124809095";
  const whatsappUrl = "https://wa.me/201124809095";

  const headline = isAr
    ? "أسوان في انتظارك... وإقامتك تبدأ من هنا"
    : "Aswan is Calling... Your Perfect Stay Starts Here";

  const description = isAr
    ? "استمتع بموقع مميز في قلب أسوان، واختر الغرفة المناسبة لك، وتواصل معنا لمراجعة التوافر وتأكيد تفاصيل إقامتك."
    : "Experience an exceptional stay in the heart of downtown Aswan. Select your ideal room and connect directly with our front desk team to confirm your reservation.";

  return (
    <section
      data-testid="final-booking-cta-section"
      className="relative overflow-hidden bg-navy-950 py-16 sm:py-24 text-white"
    >
      {/* Subtle luxury glow backgrounds */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 start-1/2 -translate-x-1/2 h-96 w-[42rem] rounded-full bg-gold-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 start-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
      />

      <div className="container-hotel relative z-10 text-center">
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/50 bg-black/40 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-gold-300 backdrop-blur-sm">
            <MapPin className="h-4 w-4 text-gold-400" />
            <span>KEYLANY HOTEL ASWAN</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-white drop-shadow">
            {headline}
          </h2>

          <p className="mx-auto max-w-2xl text-sm sm:text-lg leading-relaxed text-sand-100/90">
            {description}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap items-center justify-center gap-3.5 pt-4">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="final-cta-whatsapp-btn"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-emerald-600 px-8 py-4 text-base sm:text-lg font-extrabold text-white shadow-2xl transition hover:bg-emerald-500 hover:scale-[1.02]"
            >
              <MessageCircle className="h-5 w-5 shrink-0" />
              <span>{isAr ? "احجز عبر واتساب" : "Book via WhatsApp"}</span>
            </a>

            <a
              href={`tel:${receptionPhone}`}
              data-testid="final-cta-phone-btn"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-2xl bg-[#C59B27] px-8 py-4 text-base sm:text-lg font-extrabold text-[#0F2942] shadow-2xl transition hover:bg-gold-400 hover:scale-[1.02]"
            >
              <Phone className="h-5 w-5 shrink-0" />
              <span>
                {isAr ? "تواصل مع الاستقبال" : "Call Front Desk"}{" "}
                <span dir="ltr">({receptionPhone})</span>
              </span>
            </a>

            <Link
              href="/booking"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-white/10 border border-white/20 px-6 py-4 text-base font-bold text-white shadow-xl backdrop-blur-sm transition hover:bg-white/20 hover:border-gold-300"
            >
              <CalendarDays className="h-5 w-5 text-gold-400 shrink-0" />
              <span>{isAr ? "احجز إقامتك أونلاين" : "Book Online"}</span>
            </Link>

            <a
              href={OFFICIAL_BOOKING_COM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-[#003580] border border-white/25 px-6 py-4 text-base font-bold text-white shadow-xl transition hover:bg-[#00265e]"
            >
              <ExternalLink className="h-4 w-4 shrink-0" />
              <span>Booking.com</span>
            </a>
          </div>

          {/* Trust Guarantees */}
          <div className="pt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-sand-200">
            <span className="inline-flex items-center gap-1.5 text-gold-300">
              <ShieldCheck className="h-4 w-4" />
              <span>
                {isAr ? "أفضل سعر للحجز المباشر" : "Best Direct Booking Rate"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-gold-300">
              <ShieldCheck className="h-4 w-4" />
              <span>
                {isAr ? "تأكيد فوري عبر واتساب" : "Instant WhatsApp Confirmation"}
              </span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-gold-300">
              <ShieldCheck className="h-4 w-4" />
              <span>
                {isAr ? "إلغاء وتعديل مرن" : "Flexible Modifications"}
              </span>
            </span>
          </div>
        </div>
      </div>

      <div className="nubian-frieze opacity-80 mt-14" aria-hidden="true" />
    </section>
  );
}
