"use client";

import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";

export default function AchievementsPage() {
  const { t } = useI18n();
  return <div><p className="text-sm font-bold text-[#82918a]">{t("pach.eyebrow")}</p><h1 className="mt-1 text-3xl">{t("pach.title")}</h1><p className="mt-2 text-[#617574]">{t("pach.lead")}</p>
    <Card className="kids-surface mt-8 max-w-xl"><span className="text-3xl">⭐</span><h2 className="mt-4 text-lg">{t("pach.item")}</h2><p className="mt-2 text-sm text-[#617574]">{t("pach.itemNote")}</p></Card>
  </div>;
}
