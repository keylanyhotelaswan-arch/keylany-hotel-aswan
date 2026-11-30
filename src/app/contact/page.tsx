import type { Metadata } from "next";
import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactFormClient } from "@/components/hotel/ContactFormClient";
import { GoogleMapsSpotlight } from "@/components/hotel/GoogleMapsSpotlight";
import { SectionHeading } from "@/components/ui/primitives";
import { getHotelProfile } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "Contact",
};

export const dynamic = "force-dynamic";

export default async function ContactPage() {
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
          title={t.nav.contact}
          subtitle={t.brandSubtitle}
        />

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-5">
            <div className="card-hotel p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold uppercase text-slate-500">
                    {t.common.phone}
                  </div>
                  <a
                    href={`tel:${profile.phone.replace(/\s+/g, "")}`}
                    dir="ltr"
                    className="text-lg font-bold text-navy-900"
                  >
                    {profile.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MessageCircle className="h-5 w-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold uppercase text-slate-500">
                    {t.common.whatsapp}
                  </div>
                  <a
                    href={profile.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="text-sm font-semibold text-gold-700 hover:underline"
                  >
                    {profile.whatsappUrl}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-gold-600 shrink-0 mt-0.5" />
                <div>
                  <div className="text-xs font-semibold uppercase text-slate-500">
                    {t.common.address}
                  </div>
                  <p className="text-sm text-slate-700">
                    {locale === "ar" ? profile.addressAr : profile.addressEn}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-gold-600 shrink-0 mt-0.5" />
                <div className="text-sm text-slate-700">
                  {t.common.checkIn}: <strong dir="ltr">{profile.checkIn}</strong>{" "}
                  | {t.common.checkOut}:{" "}
                  <strong dir="ltr">{profile.checkOut}</strong>
                </div>
              </div>
            </div>

            <GoogleMapsSpotlight locale={locale} profile={profile} compact />
          </div>

          <div className="lg:col-span-7">
            <ContactFormClient t={t} whatsappNumber={profile.whatsappNumber} />
          </div>
        </div>
      </div>
    </div>
  );
}
