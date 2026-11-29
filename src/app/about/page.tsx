import type { Metadata } from "next";
import Link from "next/link";
import { Building2, Clock, MapPin, ShieldCheck } from "lucide-react";
import { SectionHeading } from "@/components/ui/primitives";
import { getHotelProfile } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "About Us",
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [locale, profile] = await Promise.all([
    getServerLocale(),
    getHotelProfile(),
  ]);
  const t = getTranslations(locale);

  return (
    <div className="section-padding">
      <div className="container-hotel space-y-14">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-6">
            <SectionHeading
              as="h1"
              eyebrow={t.nav.about}
              title={profile.name}
              subtitle={t.brandSubtitle}
            />
            <p className="text-base leading-relaxed text-slate-600">
              {locale === "ar"
                ? "يقع فندق الكيلاني في قلب وسط مدينة أسوان بالشارع الجديد أمام صيدلية المناهري، ويقدم للزوار من مصر ومختلف دول العالم إقامة هادئة ومكيفة مع حمامات خاصة، واستقبال يعمل على مدار 24 ساعة، وتنظيف يومي، وسهولة الوصول إلى محطة القطار والأسواق وكورنيش النيل."
                : locale === "it"
                  ? "Situato su Al-Share' Al-Jadeed davanti alla Farmacia Al-Manahry nel centro di Assuan, il Keylany Hotel Aswan offre 25 camere climatizzate con bagno privato, reception 24 ore su 24 e pulizia giornaliera."
                  : locale === "es"
                    ? "Ubicado en Al-Share' Al-Jadeed frente a la Farmacia Al-Manahry en el centro de Asuán, Keylany Hotel Aswan ofrece 25 habitaciones con aire acondicionado, baño privado y recepción las 24 horas."
                    : "Located on Al-Share' Al-Jadeed opposite Al-Manahry Pharmacy in Downtown Aswan, Keylany Hotel Aswan welcomes Egyptian families and international travelers with 25 air-conditioned private rooms, 24-hour reception care, daily housekeeping, and effortless proximity to Aswan's railway station and Nile Corniche."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/rooms" className="btn-primary">
                {t.nav.rooms}
              </Link>
              <Link href="/booking" className="btn-gold">
                {t.nav.bookNow}
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-sand-200 bg-sand-100 shadow-card">
              <img
                src="/images/uploads/reception/1795735577545-ea481674.jpeg"
                alt={profile.name}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          <div className="card-hotel p-6 space-y-2">
            <MapPin className="h-6 w-6 text-gold-600" />
            <h3 className="font-serif text-xl font-semibold text-navy-900">
              {t.common.address}
            </h3>
            <p className="text-sm text-slate-600">
              {locale === "ar" ? profile.addressAr : profile.addressEn}
            </p>
          </div>
          <div className="card-hotel p-6 space-y-2">
            <Clock className="h-6 w-6 text-gold-600" />
            <h3 className="font-serif text-xl font-semibold text-navy-900">
              {t.footer.policiesTitle}
            </h3>
            <p className="text-sm text-slate-600">
              {t.common.checkIn}: <strong dir="ltr">{profile.checkIn}</strong>
              <br />
              {t.common.checkOut}: <strong dir="ltr">{profile.checkOut}</strong>
            </p>
          </div>
          <div className="card-hotel p-6 space-y-2">
            <ShieldCheck className="h-6 w-6 text-gold-600" />
            <h3 className="font-serif text-xl font-semibold text-navy-900">
              {t.home.workflowTitle}
            </h3>
            <p className="text-sm text-slate-600">{t.home.workflowSubtitle}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-sand-200 bg-sand-50 p-6 flex items-start gap-4">
          <Building2 className="h-6 w-6 text-gold-600 shrink-0 mt-0.5" />
          <div className="text-sm text-slate-700">
            <strong className="text-navy-900">{profile.name}</strong> —{" "}
            {locale === "ar" ? profile.addressAr : profile.addressEn}
          </div>
        </div>
      </div>
    </div>
  );
}
