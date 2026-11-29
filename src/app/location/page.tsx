import type { Metadata } from "next";
import { MapPin, Navigation, Phone, Train } from "lucide-react";
import { SectionHeading } from "@/components/ui/primitives";
import { getHotelProfile } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "Location",
};

export const dynamic = "force-dynamic";

export default async function LocationPage() {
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
          title={t.home.locationTitle}
          subtitle={locale === "ar" ? profile.addressAr : profile.addressEn}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="card-hotel p-8 space-y-6 lg:col-span-6">
            <div className="space-y-2">
              <h2 className="font-serif text-2xl font-semibold text-navy-900">
                {t.common.address}
              </h2>
              <p className="text-sm leading-relaxed text-slate-700">
                {profile.addressEn}
              </p>
              <p
                className="text-sm leading-relaxed font-medium text-navy-900 pt-1"
                dir="rtl"
              >
                {profile.addressAr}
              </p>
            </div>

            <div className="space-y-3 border-t border-sand-200 pt-5 text-sm text-slate-700">
              <div className="flex items-start gap-3">
                <Train className="h-5 w-5 text-gold-600 shrink-0 mt-0.5" />
                <span>
                  {locale === "ar"
                    ? "موقع مركزي في الشارع الجديد أمام صيدلية المناهري بوسط البلد، على بُعد خطوات من محطة قطار أسوان وكورنيش النيل."
                    : locale === "it"
                      ? "Posizione centrale su Al-Share' Al-Jadeed, davanti alla Farmacia Al-Manahry, a due passi dalla stazione di Assuan e dal Nilo."
                      : locale === "es"
                        ? "Ubicación céntrica en Al-Share' Al-Jadeed, frente a la Farmacia Al-Manahry, a pasos de la estación de trenes y el Nilo."
                        : "Central location on Al-Share' Al-Jadeed, opposite Al-Manahry Pharmacy in Downtown Aswan, steps from Aswan Train Station and the Nile Corniche."}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-gold-600 shrink-0" />
                <a
                  href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                  dir="ltr"
                  className="font-semibold text-navy-900"
                >
                  {profile.phone}
                </a>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href={profile.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <Navigation className="h-4 w-4" />
                {t.home.openMaps}
              </a>
              <a
                href={profile.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                {t.common.whatsapp}
              </a>
            </div>
          </div>

          <div className="card-hotel overflow-hidden bg-navy-900 text-white p-8 flex flex-col justify-between lg:col-span-6">
            <div className="space-y-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-800 text-gold-400">
                <MapPin className="h-6 w-6" />
              </div>
              <h2 className="font-serif text-2xl font-semibold">
                {profile.name}
              </h2>
              <p className="text-sm text-sand-200/85">
                {locale === "ar"
                  ? "اضغط لفتح الموقع الدقيق على خرائط جوجل والحصول على الاتجاهات المباشرة إلى الفندق."
                  : "Open the verified Google Maps pin for turn-by-turn directions to Keylany Hotel Aswan."}
              </p>
            </div>
            <div className="pt-8">
              <a
                href={profile.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold w-full text-center"
              >
                <MapPin className="h-4 w-4" />
                {t.home.openMaps}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
