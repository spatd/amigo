"use client";

import { motion } from "motion/react";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";

/** EN · РУ · ҚАЗ segmented switch with a sliding pill. */
export function LanguageSwitch({ tone = "dark", id = "lang" }: { tone?: "dark" | "light"; id?: string }) {
  const { locale, setLocale, t } = useI18n();
  const light = tone === "light";
  return <div role="radiogroup" aria-label={t("common.language")} className={`inline-flex items-center rounded-full p-1 ${light ? "bg-white/20" : "bg-white shadow-[0_2px_0_var(--line)]"}`}>
    {LOCALES.map((l) => {
      const active = l === locale;
      return <button key={l} role="radio" aria-checked={active} title={LOCALE_LABELS[l].name} onClick={() => setLocale(l)}
        className={`relative min-h-8 rounded-full px-2.5 text-xs font-extrabold transition-colors ${active ? "text-[var(--ink)]" : light ? "text-white/85 hover:text-white" : "text-[var(--ink-soft)] hover:text-[var(--ink)]"}`}>
        {active && <motion.span layoutId={`${id}-pill`} className="absolute inset-0 rounded-full bg-[var(--glow)]" transition={{ type: "spring", stiffness: 520, damping: 36 }} />}
        <span className="relative">{LOCALE_LABELS[l].short}</span>
      </button>;
    })}
  </div>;
}
