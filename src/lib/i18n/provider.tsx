"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { LOCALE_COOKIE, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import { dictionaries, type MessageKey } from "@/lib/i18n/messages";

type Vars = Record<string, string | number>;
type I18n = { locale: Locale; setLocale: (next: Locale) => void; t: (key: MessageKey, vars?: Vars) => string; speechLang: string };

const I18nContext = createContext<I18n | null>(null);

function format(template: string, vars?: Vars) {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => String(vars[name] ?? `{${name}}`));
}

export function I18nProvider({ initialLocale, children }: { initialLocale: Locale; children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
  }, []);
  const value = useMemo<I18n>(() => ({
    locale,
    setLocale,
    speechLang: LOCALE_LABELS[locale].speech,
    t: (key, vars) => format(dictionaries[locale][key] ?? dictionaries.en[key] ?? key, vars),
  }), [locale, setLocale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
