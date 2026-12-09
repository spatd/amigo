"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { AmiCoin } from "@/components/coins/ami-coin";
import { Sticker } from "@/components/stickers/sticker";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { todayKey, type DemoChild } from "@/lib/demo/family-store";
import { ALL_TASKS } from "@/lib/tasks/catalog";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

function last7(child: DemoChild) {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const key = todayKey(d);
    const n = ALL_TASKS.filter((tk) => child.taskDays?.[tk.id]?.includes(key)).length;
    return { key, n, label: d.toLocaleDateString(undefined, { weekday: "narrow" }) };
  });
}

export default function ParentChildrenPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  return <div><p className="text-sm font-bold text-[#82918a]">{t("pch.eyebrow")}</p><h1 className="mt-1 text-3xl">{t("pch.title")}</h1><p className="mt-2 text-[#617574]">{t("pch.lead")} <Link href="/parent" className="font-semibold text-[var(--teal)]">{t("pch.leadLink")}</Link>.</p>
    {!ready ? <Card className="mt-8 animate-pulse"><div className="h-16 rounded bg-[#edf0e9]" /></Card> : family.children.length ? <div className="mt-8 grid gap-5 lg:grid-cols-2">{family.children.map((child, ci) => {
      const week = last7(child);
      const max = Math.max(1, ...week.map((d) => d.n));
      const counts = ALL_TASKS.map((tk) => ({ tk, n: child.taskDays?.[tk.id]?.length ?? 0 })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
      return <motion.div key={child.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: ci * .06, ease: [.23, 1, .32, 1] }}><Card>
        <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-[var(--mint-wash)]"><Sticker id="daisy" size={38} /></span><div><h2 className="text-xl">{child.name}</h2><span className={`text-xs font-bold ${child.connected ? "text-[#34715d]" : "text-[#806b3d]"}`}>{child.connected ? t("pov.connected") : t("pov.waiting")}</span></div></div><span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4cf] px-3 py-1.5 font-extrabold text-[#6d5216]"><AmiCoin size={22} spin />{child.coins}</span></div>
        <p className="mt-5 text-sm font-bold text-[#789087]">{t("track.week")}</p>
        <div className="mt-2 flex h-28 items-end gap-2">{week.map((d, i) => <div key={d.key} className="flex flex-1 flex-col items-center gap-1"><motion.span className="w-full rounded-t-lg bg-[var(--studio)]" initial={{ height: 4 }} animate={{ height: 4 + (d.n / max) * 80 }} transition={{ delay: .1 + i * .05, type: "spring", stiffness: 200, damping: 18 }} title={`${d.n}`} /><span className="text-[11px] font-bold text-[#87928b]">{d.label}</span></div>)}</div>
        <p className="mt-5 text-sm font-bold text-[#789087]">{t("track.perTask")}</p>
        {counts.length ? <ul className="mt-2 flex flex-wrap gap-2">{counts.map(({ tk, n }) => <li key={tk.id} className="inline-flex items-center gap-1.5 rounded-full bg-[#f4f4ee] px-3 py-1.5 text-sm font-semibold"><Sticker id={tk.id} size={22} />{t(`task.${tk.id}` as MessageKey)} <span className="font-extrabold text-[var(--teal)]">{t("track.times", { n })}</span></li>)}</ul> : <p className="mt-2 text-sm text-[#718078]">{t("track.empty", { name: child.name })}</p>}
      </Card></motion.div>;
    })}</div>
      : <Card className="mt-8 max-w-xl"><Sticker id="water-plant" size={56} /><h2 className="mt-4 text-xl">{t("pch.emptyTitle")}</h2><p className="mt-2 text-sm leading-6 text-[#617574]">{t("pch.emptyLead")}</p><Link href="/parent" className="btn-3d btn-teal mt-5 inline-flex min-h-11 items-center rounded-full px-5 text-sm">{t("pch.emptyCta")}</Link></Card>}
  </div>;
}
