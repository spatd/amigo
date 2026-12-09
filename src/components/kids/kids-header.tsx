"use client";

import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { WalletPill } from "@/components/coins/coin-fly";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

/** Top bar for the kids spaces: logo, the child's Ami coin wallet (or whose space this is), and the language switch. */
export function KidsHeader({ home, labelKey, wide = false, wallet = false }: { home: string; labelKey: MessageKey; wide?: boolean; wallet?: boolean }) {
  const { t } = useI18n();
  const { family } = useDemoFamily();
  const child = family.children.find((c) => c.id === family.activeChildId && c.connected);
  return <header className={`mx-auto flex items-center justify-between gap-3 px-5 py-5 sm:px-8 ${wide ? "max-w-7xl" : "max-w-6xl"}`}>
    <Link href={home} aria-label="AMIGO Kids"><Wordmark /></Link>
    <div className="flex items-center gap-2">
      {wallet && child ? <Link href="/child/rewards" aria-label={`${child.coins} ${t("coin.name")}`}><WalletPill coins={child.coins} label={t("coin.name")} /></Link>
        : <span className="hidden rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[var(--ink-soft)] shadow-[0_2px_0_var(--line)] sm:inline-block">{t(labelKey)}</span>}
      <LanguageSwitch id={`${home}-lang`} />
    </div>
  </header>;
}
