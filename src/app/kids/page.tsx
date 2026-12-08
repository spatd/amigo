"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AmiGreeting } from "@/components/kids/ami-greeting";
import { AdventureCard, type Adventure } from "@/components/kids/adventure-card";
import { CoinBalance } from "@/components/kids/coin-balance";
import { ProgressSummary } from "@/components/kids/progress-summary";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

// Local demonstration content only. These activities, progress values and coins are not persisted.
const kidsAdventures: Adventure[] = [
  { id: "snack", icon: "🥝", tint: "bg-[#fff0d1]" },
  { id: "backpack", icon: "🎒", tint: "bg-[#fbe7df]" },
  { id: "plant", icon: "🪴", tint: "bg-[#e5f0df]" },
];

function AdventureDialog({ adventure, onClose }: { adventure: Adventure | null; onClose: () => void }) {
  const { t } = useI18n();
  const k = (s: string) => `kadv.${adventure?.id}.${s}` as MessageKey;
  return <AnimatePresence>
    {adventure && <motion.div className="fixed inset-0 z-40 flex items-end justify-center bg-[#183334]/40 p-0 backdrop-blur-sm sm:items-center sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <motion.section role="dialog" aria-modal="true" aria-labelledby="adventure-title" className="w-full max-w-lg rounded-t-[30px] bg-white p-6 shadow-2xl sm:rounded-[30px] sm:p-8"
        initial={{ y: 40, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
        <div className="flex items-start justify-between"><div><motion.span initial={{ rotate: -12, scale: .8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="grid size-14 place-items-center rounded-[19px] bg-[var(--mint-wash)] text-3xl" aria-hidden="true">{adventure.icon}</motion.span><p className="mt-5 text-sm font-bold text-[#64827a]">{t("kdialog.eyebrow")}</p><h2 id="adventure-title" className="mt-1 text-2xl">{t(k("title"))}</h2></div><button autoFocus onClick={onClose} aria-label={t("common.close")} className="grid size-11 place-items-center rounded-full bg-[#f2f0e7] text-xl hover:bg-[#e8e5d9] active:scale-95">×</button></div>
        <p className="mt-3 leading-7 text-[#617574]">{t(k("detail"))}</p>
        <ol className="mt-5 space-y-3">{["s1", "s2", "s3"].map((s, i) => <motion.li key={s} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .12 + i * .06, ease: [.23, 1, .32, 1] }} className="flex items-start gap-3 rounded-2xl bg-[#f4f3ea] p-3.5 text-sm"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-[#167f78]">{i + 1}</span><span className="pt-1">{t(k(s))}</span></motion.li>)}</ol>
        <button onClick={onClose} className="btn-3d btn-teal mt-6 min-h-12 w-full rounded-full text-sm">{t("kdialog.ok")}</button>
        <p className="mt-3 text-center text-[11px] text-[#8a9690]">{t("kdialog.note")}</p>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}

export default function KidsPage() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<Adventure | null>(null);
  // /kids?open=snack opens that adventure straight away (used by the Adventures tab)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    const found = kidsAdventures.find((a) => a.id === id);
    if (found) { setSelected(found); document.getElementById("adventures")?.scrollIntoView({ behavior: "smooth" }); }
  }, []);
  return <div className="pb-5">
    <AmiGreeting />
    <section id="adventures" className="mt-9 scroll-mt-6 sm:mt-11" aria-labelledby="adventures-heading"><div className="mb-4 flex items-end justify-between"><h2 id="adventures-heading" className="text-2xl sm:text-[28px]">{t("kids.adv.title")} <span className="text-[#edae45]">✦</span></h2><span className="hidden text-xs font-medium text-[#88938d] sm:block">{t("kids.adv.hint")}</span></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{kidsAdventures.map((adventure, i) => <motion.div key={adventure.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06, duration: .4, ease: [.23, 1, .32, 1] }}><AdventureCard adventure={adventure} onSelect={setSelected} /></motion.div>)}</div></section>
    <section className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-[1.1fr_.9fr]"><ProgressSummary /><div className="flex flex-col gap-3"><CoinBalance /><Link href="/kids/rewards" className="group chip-3d flex min-h-14 items-center justify-between rounded-full border-2 border-[#e7dfc9] bg-white px-5 text-sm font-bold text-[#415b51]"><span><span className="mr-2" aria-hidden="true">🎁</span>{t("kids.seeRewards")}</span><span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">→</span></Link></div></section>
    <p className="mt-6 text-center text-[11px] text-[#89948d]">{t("kids.footer")}</p>
    <AdventureDialog adventure={selected} onClose={() => setSelected(null)} />
  </div>;
}
