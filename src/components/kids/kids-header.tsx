"use client";

import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

/** Top bar for the kids spaces: logo, whose space this is, and the language switch. */
export function KidsHeader({ home, labelKey, wide = false }: { home: string; labelKey: MessageKey; wide?: boolean }) {
  const { t } = useI18n();
  return <header className={`mx-auto flex items-center justify-between gap-3 px-5 py-5 sm:px-8 ${wide ? "max-w-7xl" : "max-w-6xl"}`}>
    <Link href={home} aria-label="AMIGO Kids"><Wordmark /></Link>
    <div className="flex items-center gap-2">
      <span className="hidden rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[var(--ink-soft)] shadow-[0_2px_0_var(--line)] sm:inline-block">{t(labelKey)}</span>
      <LanguageSwitch id={`${home}-lang`} />
    </div>
  </header>;
}
