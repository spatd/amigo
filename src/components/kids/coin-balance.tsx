"use client";

import { CountUp } from "@/components/ui/count-up";
import { AmiCoin } from "@/components/coins/ami-coin";
import { useI18n } from "@/lib/i18n/provider";

export function CoinBalance({ coins = 24 }: { coins?: number }) {
  const { t } = useI18n();
  return <div className="grain flex min-h-[112px] items-center gap-4 rounded-[28px] bg-[#fff3c4] p-5">
    <AmiCoin size={56} spin />
    <div><p className="text-sm font-bold text-[#7d6940]">{t("coins.label")}</p><p className="font-display text-3xl text-[#483b25]"><CountUp to={coins} /> <span className="text-base">{t("coins.unit")}</span></p><p className="mt-0.5 text-[11px] font-semibold text-[#857650]">{t("coins.demo")}</p></div>
  </div>;
}
