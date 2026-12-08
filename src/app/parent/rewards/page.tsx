"use client";

import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";

export default function RewardsPage() {
  const { t } = useI18n();
  return <div><p className="text-sm font-bold text-[#82918a]">{t("prew.eyebrow")}</p><h1 className="mt-1 text-3xl">{t("prew.title")}</h1><p className="mt-2 text-[#617574]">{t("prew.lead")}</p>
    <div className="mt-8 grid max-w-2xl gap-4 sm:grid-cols-2"><Card className="kids-surface bg-[#fff1d2]"><span className="text-3xl">🥞</span><h2 className="mt-4 text-lg">{t("prew.pancakes")}</h2><p className="mt-2 text-sm text-[#617574]">{t("prew.pancakesNote")}</p></Card><Card className="kids-surface bg-[#fce9e2]"><span className="text-3xl">🎨</span><h2 className="mt-4 text-lg">{t("prew.craft")}</h2><p className="mt-2 text-sm text-[#617574]">{t("prew.craftNote")}</p></Card></div>
  </div>;
}
