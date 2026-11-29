import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { SectionHeading } from "@/components/ui/primitives";
import { VERIFIED_FACILITY_KEYS } from "@/config/hotel";
import { getHotelProfile } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "Hotel Services",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [locale, profile] = await Promise.all([
    getServerLocale(),
    getHotelProfile(),
  ]);
  const t = getTranslations(locale);

  return (
    <div className="section-padding">
      <div className="container-hotel space-y-12">
        <SectionHeading
          as="h1"
          eyebrow={t.brandName}
          title={t.home.facilitiesTitle}
          subtitle={t.home.facilitiesSubtitle}
        />

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {VERIFIED_FACILITY_KEYS.map((key) => {
            const fac = t.facilities[key];
            return (
              <div key={key} className="card-hotel p-6 space-y-3">
                <CheckCircle2 className="h-6 w-6 text-gold-600" />
                <h2 className="font-serif text-xl font-semibold text-navy-900">
                  {fac.title}
                </h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {fac.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="card-hotel bg-sand-50 p-8 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-700">
              <Clock className="h-4 w-4" />
              <span>{t.footer.policiesTitle}</span>
            </div>
            <p className="text-sm text-navy-900">
              {t.common.checkIn}: <strong dir="ltr">{profile.checkIn}</strong>{" "}
              · {t.common.checkOut}:{" "}
              <strong dir="ltr">{profile.checkOut}</strong>
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/tours" className="btn-outline">
              {t.nav.tours}
            </Link>
            <Link href="/booking" className="btn-gold">
              {t.nav.bookNow}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
