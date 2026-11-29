import type { Metadata } from "next";
import { FaqAccordionClient } from "@/components/hotel/FaqAccordionClient";
import { SectionHeading } from "@/components/ui/primitives";
import { listFaqs } from "@/features/admin/content-service";
import { getServerLocale, getTranslations } from "@/features/localization/server";

export const metadata: Metadata = {
  title: "FAQ",
};

export const dynamic = "force-dynamic";

export default async function FaqPage() {
  const [locale, faqs] = await Promise.all([
    getServerLocale(),
    listFaqs(true),
  ]);
  const t = getTranslations(locale);

  return (
    <div className="section-padding">
      <div className="container-hotel space-y-10">
        <SectionHeading
          as="h1"
          eyebrow={t.brandName}
          title={t.nav.faq}
          subtitle={t.brandSubtitle}
        />
        <FaqAccordionClient faqs={faqs} locale={locale} />
      </div>
    </div>
  );
}
