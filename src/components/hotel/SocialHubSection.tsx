import React from "react";
import { ExternalLink, Instagram, MessageCircle, ShieldCheck } from "lucide-react";
import { ScrollReveal } from "@/components/ui/MotionPrimitives";
import { SectionHeading } from "@/components/ui/primitives";
import { OFFICIAL_SOCIAL_LINKS } from "@/config/hotel";
import { getUiCopy } from "@/features/localization/ui-copy";
import type { Locale } from "@/types/hotel";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current" aria-hidden="true">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.81a8.18 8.18 0 0 0 4.76 1.52V6.88a4.84 4.84 0 0 1-1-.19z" />
    </svg>
  );
}

export function SocialHubSection({ locale }: { locale: Locale }) {
  const copy = getUiCopy(locale).socialHub;

  const cards = [
    {
      key: "facebook",
      href: OFFICIAL_SOCIAL_LINKS.facebook,
      info: copy.channels.facebook,
      cta: copy.followCta,
      iconBg: "bg-[#1877F2]/15 text-[#1877F2]",
      borderHover: "hover:border-[#1877F2]/50",
      icon: <FacebookIcon />,
    },
    {
      key: "instagram",
      href: OFFICIAL_SOCIAL_LINKS.instagram,
      info: copy.channels.instagram,
      cta: copy.followCta,
      iconBg: "bg-rose-500/15 text-rose-600",
      borderHover: "hover:border-rose-400/50",
      icon: <Instagram className="h-5 w-5" />,
    },
    {
      key: "tiktok",
      href: OFFICIAL_SOCIAL_LINKS.tiktok,
      info: copy.channels.tiktok,
      cta: copy.followCta,
      iconBg: "bg-navy-900/10 text-navy-900",
      borderHover: "hover:border-navy-900/40",
      icon: <TikTokIcon />,
    },
    {
      key: "booking",
      href: OFFICIAL_SOCIAL_LINKS.bookingCom,
      info: copy.channels.bookingCom,
      cta: copy.bookCta,
      iconBg: "bg-[#003580]/15 text-[#003580]",
      borderHover: "hover:border-[#003580]/60",
      icon: <ShieldCheck className="h-5 w-5" />,
    },
    {
      key: "whatsapp",
      href: OFFICIAL_SOCIAL_LINKS.whatsapp,
      info: copy.channels.whatsapp,
      cta: copy.bookCta,
      iconBg: "bg-emerald-500/15 text-emerald-700",
      borderHover: "hover:border-emerald-500/50",
      icon: <MessageCircle className="h-5 w-5" />,
    },
  ];

  return (
    <section
      id="social"
      className="section-padding bg-gradient-to-b from-white via-sand-50 to-white border-t border-sand-200 scroll-mt-20"
    >
      <div className="container-hotel space-y-10">
        <SectionHeading
          align="center"
          eyebrow={copy.eyebrow}
          title={copy.title}
          subtitle={copy.subtitle}
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {cards.map((card, idx) => (
            <ScrollReveal key={card.key} delayMs={idx * 60}>
              <a
                href={card.href}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`social-hub-${card.key}`}
                className={`group flex h-full flex-col justify-between rounded-2xl border border-sand-200 bg-white/80 p-5 shadow-card backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:shadow-elevated ${card.borderHover}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.iconBg} transition-transform duration-300 group-hover:scale-105`}
                    >
                      {card.icon}
                    </div>
                    <ExternalLink className="h-4 w-4 text-slate-400 transition group-hover:text-navy-900" />
                  </div>
                  <div>
                    <h3 className="font-serif text-base font-bold text-navy-900">
                      {card.info.title}
                    </h3>
                    <div className="text-xs font-semibold text-gold-700 mt-0.5" dir="ltr">
                      {card.info.handle}
                    </div>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-600">
                    {card.info.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-sand-200/80 text-xs font-bold text-navy-900 group-hover:text-gold-700">
                  {card.cta} →
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
