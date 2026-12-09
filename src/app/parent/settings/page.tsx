"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";
import { Sticker } from "@/components/stickers/sticker";

export default function SettingsPage() {
  const { t } = useI18n();
  return <div><p className="text-sm font-bold text-[#82918a]">{t("pset.eyebrow")}</p><h1 className="mt-1 text-3xl">{t("pset.title")}</h1>
    <div className="mt-8 grid max-w-3xl gap-4 md:grid-cols-2">
      <Card><h2 className="text-lg">{t("pset.privacyTitle")}</h2><p className="mt-2 text-sm leading-6 text-[#617574]">{t("pset.privacyBody")}</p><Link href="/privacy" className="mt-4 inline-block text-sm font-semibold text-[var(--teal)]">{t("pset.privacyLink")} →</Link></Card>
      <Card className="bg-[var(--lilac-wash)]"><h2 className="flex items-center gap-2 text-lg"><Sticker id="speaker" size={30} />{t("pset.voiceTitle")}</h2><p className="mt-2 text-sm leading-6 text-[#617574]">{t("pset.voiceBody")}</p><Link href="/voices" className="btn-3d btn-teal mt-4 inline-flex min-h-11 items-center rounded-full px-5 text-sm">{t("pset.voiceLink")}</Link></Card>
    </div>
  </div>;
}
