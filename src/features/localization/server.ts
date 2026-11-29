import { cookies } from "next/headers";
import { LOCALE_LABELS } from "@/config/hotel";
import { SUPPORTED_LOCALES, type Locale } from "@/types/hotel";
import { TRANSLATIONS, type TranslationBundle } from "./dictionary";

export const LOCALE_COOKIE = "keylany_locale";

export function normalizeLocale(input: string | undefined | null): Locale {
  if (input && SUPPORTED_LOCALES.includes(input as Locale)) {
    return input as Locale;
  }
  return "en";
}

export async function getServerLocale(): Promise<Locale> {
  const store = await cookies();
  return normalizeLocale(store.get(LOCALE_COOKIE)?.value);
}

export function getTranslations(locale: Locale): TranslationBundle {
  return TRANSLATIONS[locale] ?? TRANSLATIONS.en;
}

export function getDirection(locale: Locale): "rtl" | "ltr" {
  return LOCALE_LABELS[locale]?.dir ?? "ltr";
}
