"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useI18n } from "@/lib/i18n/provider";

export default function ParentChildrenPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  return <div><p className="text-sm font-bold text-[#82918a]">{t("pch.eyebrow")}</p><h1 className="mt-1 text-3xl">{t("pch.title")}</h1><p className="mt-2 text-[#617574]">{t("pch.lead")} <Link href="/parent" className="font-semibold text-[var(--teal)]">{t("pch.leadLink")}</Link>.</p>
    {!ready ? <Card className="mt-8 animate-pulse"><div className="h-16 rounded bg-[#edf0e9]" /></Card> : family.children.length ? <div className="mt-8 grid gap-4 sm:grid-cols-2">{family.children.map((child) => <Card key={child.id} className="bg-[var(--mint-wash)]"><div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-white text-2xl">🌼</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${child.connected ? "bg-white text-[#34715d]" : "bg-[#fff0ca] text-[#806b3d]"}`}>{child.connected ? t("pov.connected") : t("pov.waiting")}</span></div><h2 className="mt-4 text-xl">{child.name}</h2><p className="mt-1 text-sm text-[#617574]">{t("pch.tried", { n: child.completedAdventureIds.length })}</p><Link href="/parent" className="chip-3d mt-4 inline-flex min-h-10 items-center rounded-full border-2 border-white bg-white px-4 text-sm font-bold">{t("pch.open")} →</Link></Card>)}</div>
      : <Card className="mt-8 max-w-xl"><span className="text-3xl">🌱</span><h2 className="mt-4 text-xl">{t("pch.emptyTitle")}</h2><p className="mt-2 text-sm leading-6 text-[#617574]">{t("pch.emptyLead")}</p><Link href="/parent" className="btn-3d btn-teal mt-5 inline-flex min-h-11 items-center rounded-full px-5 text-sm">{t("pch.emptyCta")}</Link></Card>}
  </div>;
}
