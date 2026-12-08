"use client";

import { CountUp } from "@/components/ui/count-up";
import { useI18n } from "@/lib/i18n/provider";

export function CoinBalance({ coins = 24 }: { coins?: number }) {
  const { t } = useI18n();
  return <div className="grain flex min-h-[112px] items-center gap-4 rounded-[28px] bg-[#fff3c4] p-5">
    <span className="coin-spark grid size-14 place-items-center rounded-full bg-[var(--glow)] font-display text-2xl text-[#7a5d12] shadow-[inset_0_-4px_0_var(--glow-lip),0_6px_14px_-6px_rgba(180,140,30,.6)]" aria-hidden="true">✦</span>
    <div><p className="text-sm font-bold text-[#7d6940]">{t("coins.label")}</p><p className="font-display text-3xl text-[#483b25]"><CountUp to={coins} /> <span className="text-base">{t("coins.unit")}</span></p><p className="mt-0.5 text-[11px] font-semibold text-[#857650]">{t("coins.demo")}</p></div>
  </div>;
}
