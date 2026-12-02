import { en } from "./en";
import { fr } from "./fr";
import { it } from "./it";
import { es } from "./es";
import { DEFAULT_LOCALE, LOCALES, type Dictionary, type Locale } from "./types";

const DICTIONARIES: Record<Locale, Dictionary> = {
  en,
  fr,
  it,
  es,
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale = DEFAULT_LOCALE): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES[DEFAULT_LOCALE];
}

export * from "./types";
