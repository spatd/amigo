"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { AmiCompanion } from "@/components/child/ami-companion";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { CountUp } from "@/components/ui/count-up";
import { journeys } from "@/lib/demo/journeys";
import { useI18n } from "@/lib/i18n/provider";

export default function ChildHomePage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  if (!ready) return <div className="min-h-80 animate-pulse rounded-[36px] bg-[#e5f4eb] p-10"><div className="h-8 w-48 rounded bg-white/70" /></div>;
  if (!child) return <section className="mx-auto max-w-xl rounded-[36px] bg-[var(--mint-wash)] p-7 text-center shadow-[var(--kids-shadow)] sm:p-10"><AmiMascot size="medium" className="mx-auto w-52" mood="curious" state="greeting" /><p className="mt-2 text-sm font-bold text-[#608077]">{t("chome.waitEyebrow")}</p><h1 className="mt-1 text-3xl">{t("chome.waitTitle")}</h1><p className="mt-2 text-[#526f67]">{t("chome.waitLead")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-5 inline-flex min-h-12 items-center rounded-full px-6">{t("chome.waitCta")}</Link></section>;
  const total = journeys.reduce((sum, j) => sum + j.activities.length, 0);
  const done = child.completedAdventureIds.length;
  const card = (i: number) => ({ initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { delay: .15 + i * .06, duration: .45, ease: [.23, 1, .32, 1] as const } });
  return <div className="space-y-6 pb-3">
    <AmiCompanion childName={child.name} />
    <section className="grid gap-4 lg:grid-cols-[1.1fr_.9fr]">
      <motion.div {...card(0)}><Link href="/child/adventures" className="group kids-surface block h-full overflow-hidden rounded-[30px] bg-[#fff0d1] p-5 sm:p-6"><div className="flex items-center justify-between"><div><p className="text-sm font-bold text-[#816b3d]">{t("chome.pathEyebrow")}</p><h2 className="mt-1 text-2xl">{t("chome.pathTitle")}</h2><p className="mt-1 text-sm text-[#6d6958]">{t("chome.pathLead")}</p></div><span className="grid size-14 place-items-center rounded-[19px] bg-white/75 text-3xl transition-transform group-hover:rotate-6 group-hover:scale-110">🧭</span></div>
        <div className="mt-5"><div className="progress-track"><motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${Math.max(6, (done / total) * 100)}%` }} transition={{ duration: 1, delay: .4, ease: [.2, .8, .3, 1] }} /></div><div className="mt-3 flex items-center justify-between text-sm font-bold text-[#6e5b34]"><span>{t("road.count", { done, total })}</span><span>{t("chome.go")} <span className="inline-block transition-transform group-hover:translate-x-1">→</span></span></div></div></Link></motion.div>
      <motion.section {...card(1)} className="rounded-[30px] bg-[var(--ink)] p-5 text-white shadow-[var(--kids-shadow)] sm:p-6"><div className="flex items-start justify-between"><div><p className="text-sm font-bold text-[#b6d4c8]">{t("chome.progressEyebrow")}</p><h2 className="mt-1 text-2xl">{t("chome.progressTitle")}</h2></div><span className="grid size-12 place-items-center rounded-[17px] bg-white/10 text-2xl">🌱</span></div><div className="mt-5 flex items-end justify-between"><div><p className="font-display text-4xl text-[var(--glow)]"><CountUp to={done} /></p><p className="mt-1 text-sm text-[#c3d6cc]">{t("chome.wins", { n: done })}. {t("chome.progressLead")}</p></div><div className="flex items-end gap-1.5" aria-hidden="true">{[24, 40, 32, 48].map((h, i) => <motion.span key={i} className="w-2.5 rounded-full" style={{ background: ["#ffe27a", "#62d2af", "#f4b3bd", "#ffe27a"][i] }} initial={{ height: 0 }} animate={{ height: h }} transition={{ delay: .5 + i * .08, type: "spring", stiffness: 200, damping: 14 }} />)}</div></div></motion.section>
    </section>
    <section className="grid gap-4 sm:grid-cols-[.82fr_1.18fr]">
      <motion.div {...card(2)} className="flex min-h-[112px] items-center gap-4 rounded-[28px] bg-[#fff2ce] px-5 py-4 shadow-[var(--kids-shadow)]"><span className="coin-spark grid size-14 place-items-center rounded-full bg-[var(--glow)] text-3xl shadow-[inset_0_-4px_0_var(--glow-lip)]">✦</span><div><p className="text-sm font-semibold text-[#7e6b44]">{t("chome.coins")}</p><p className="font-display text-3xl"><CountUp to={child.coins} /> <span className="text-sm">{t("coins.unit")}</span></p></div></motion.div>
      <motion.div {...card(3)}><Link href="/child/rewards" className="group kids-surface flex h-full min-h-[112px] items-center justify-between rounded-[28px] bg-[#fbe7df] px-5 py-4"><div><p className="text-sm font-bold text-[#95695c]">{t("chome.rewardsEyebrow")}</p><h2 className="mt-1 text-xl">{t("chome.rewardsTitle")} <span className="inline-block transition-transform group-hover:translate-x-1">→</span></h2><p className="mt-1 text-sm text-[#765d55]">{t("chome.rewardsLead")}</p></div><span className="text-4xl transition-transform group-hover:-rotate-6 group-hover:scale-110">🎁</span></Link></motion.div>
    </section>
    <p className="text-center text-[11px] text-[#89948d]">{t("chome.foot")}</p>
  </div>;
}
