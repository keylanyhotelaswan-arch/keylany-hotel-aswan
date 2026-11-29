import type { Metadata } from "next";
import Script from "next/script";
import { FloatingContactActions } from "@/components/hotel/FloatingContactActions";
import { NationalityProvider } from "@/components/layout/NationalityContext";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getHotelProfile } from "@/features/admin/content-service";
import { getAnalyticsSettings } from "@/features/admin/seo-service";
import {
  getDirection,
  getServerLocale,
  getTranslations,
} from "@/features/localization/server";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const [locale, analytics] = await Promise.all([
    getServerLocale(),
    getAnalyticsSettings().catch(() => ({
      ga4MeasurementId: "",
      gscVerificationToken: "",
      gscSiteUrl: "",
      gbpUrl: "",
    })),
  ]);
  const t = getTranslations(locale);

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default:
        locale === "ar"
          ? "فندق الكيلاني أسوان | إقامة مريحة في قلب وسط البلد"
          : locale === "it"
            ? "Keylany Hotel Aswan | Hotel nel Centro di Assuan, Egitto"
            : locale === "es"
              ? "Keylany Hotel Aswan | Hotel en el Centro de Asuán, Egipto"
              : "Keylany Hotel Aswan | Hotel in Aswan Downtown, Egypt",
      template: `%s | ${t.brandName}`,
    },
    description: t.hero.subtitle,
    verification: analytics.gscVerificationToken
      ? { google: analytics.gscVerificationToken }
      : undefined,
    icons: {
      icon: [
        { url: "/favicon.ico" },
        { url: "/images/logo.png", type: "image/png" },
      ],
      apple: "/images/logo.png",
    },
    keywords: [
      "Keylany Hotel Aswan",
      "Hotel in Aswan Downtown",
      "Hotels in Aswan Egypt",
      "Downtown Aswan Accommodation",
      "Family Hotel in Aswan",
      "Budget Hotel in Aswan",
      "فندق الكيلاني أسوان",
      "فنادق وسط البلد أسوان",
    ],
    openGraph: {
      type: "website",
      siteName: "KEYLANY HOTEL ASWAN",
      title: t.brandName,
      description: t.hero.subtitle,
      images: [{ url: "/images/logo.png" }],
    },
    alternates: {
      canonical: "/",
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [locale, profile, analytics] = await Promise.all([
    getServerLocale(),
    getHotelProfile(),
    getAnalyticsSettings().catch(() => ({
      ga4MeasurementId: "",
      gscVerificationToken: "",
      gscSiteUrl: "",
      gbpUrl: "",
    })),
  ]);
  const dir = getDirection(locale);
  const t = getTranslations(locale);
  const hasGa4 = /^G-[A-Z0-9]+$/i.test(analytics.ga4MeasurementId.trim());

  const hotelJsonLd = {
    "@context": "https://schema.org",
    "@type": ["Hotel", "LocalBusiness"],
    name: profile.name,
    alternateName: profile.arabicName,
    telephone: profile.phone,
    email: profile.email,
    priceRange: "$$",
    checkinTime: "13:00",
    checkoutTime: "11:00",
    sameAs: analytics.gbpUrl ? [analytics.gbpUrl] : undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: "25 El Keylany Street, New Street, Downtown",
      addressLocality: "Aswan",
      addressRegion: "Aswan Governorate",
      addressCountry: "EG",
    },
    hasMap: profile.mapsUrl,
    amenityFeature: [
      { "@type": "LocationFeatureSpecification", name: "Free Wi-Fi", value: true },
      { "@type": "LocationFeatureSpecification", name: "Air conditioning", value: true },
      { "@type": "LocationFeatureSpecification", name: "24-hour front desk", value: true },
      { "@type": "LocationFeatureSpecification", name: "Daily housekeeping", value: true },
    ],
  };

  return (
    <html lang={locale} dir={dir}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Playfair+Display:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Tajawal:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-screen flex flex-col font-sans bg-sand-50 text-charcoal-900 pb-16 md:pb-0">
        {hasGa4 && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${analytics.ga4MeasurementId.trim()}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${analytics.ga4MeasurementId.trim()}');`}
            </Script>
          </>
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(hotelJsonLd) }}
        />
        <NationalityProvider>
          <SiteHeader locale={locale} t={t} profile={profile} />
          <main className="flex-1 animate-page-enter">{children}</main>
          <FloatingContactActions locale={locale} profile={profile} />
          <SiteFooter locale={locale} t={t} profile={profile} />
        </NationalityProvider>
      </body>
    </html>
  );
}
