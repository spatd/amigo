"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { useI18n } from "@/lib/i18n/provider";

export default function PrivacyPage() {
  const { t } = useI18n();
  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-12">
    <div className="flex items-center justify-between"><Link href="/" className="text-sm font-semibold text-[var(--teal)]">← {t("priv.back")}</Link><LanguageSwitch id="privacy-lang" /></div>
    <h1 className="mt-8 text-3xl">{t("priv.title")}</h1><p className="mt-3 leading-7 text-[#617574]">{t("priv.lead")}</p>
    <div className="mt-8 space-y-4">{(["1", "2", "3", "4"] as const).map((n) => <Card key={n}><h2 className="text-lg">{t(`priv.${n}t`)}</h2><p className="mt-2 text-sm leading-6 text-[#617574]">{t(`priv.${n}b`)}</p></Card>)}</div>
  </main>;
}
