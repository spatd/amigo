export const LOCALES = ["en", "ru", "kk"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "amigo.lang";

export const LOCALE_LABELS: Record<Locale, { short: string; name: string; speech: string }> = {
  en: { short: "EN", name: "English", speech: "en-US" },
  ru: { short: "РУ", name: "Русский", speech: "ru-RU" },
  kk: { short: "ҚАЗ", name: "Қазақша", speech: "kk-KZ" },
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}
