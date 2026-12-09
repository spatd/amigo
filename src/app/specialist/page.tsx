"use client";

import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";
import { Sticker } from "@/components/stickers/sticker";

export default function SpecialistPage() {
  const { t } = useI18n();
  return <div><p className="text-sm font-bold text-[#74867c]">{t("spec.eyebrow")}</p><h1 className="mt-1 text-3xl">{t("spec.title")}</h1><p className="mt-3 max-w-2xl leading-7 text-[#617574]">{t("spec.lead")}</p><Card className="mt-8 max-w-2xl"><Sticker id="lock" size={52} motion="float" /><h2 className="mt-4 text-lg">{t("spec.cardTitle")}</h2><p className="mt-2 text-sm leading-6 text-[#617574]">{t("spec.cardBody")}</p></Card></div>;
}
