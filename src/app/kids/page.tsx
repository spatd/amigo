"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AmiGreeting } from "@/components/kids/ami-greeting";
import { CoinBalance } from "@/components/kids/coin-balance";
import { ProgressSummary } from "@/components/kids/progress-summary";
import { TutorialPlayer } from "@/components/tasks/tutorial-player";
import { Sticker } from "@/components/stickers/sticker";
import { AmiCoin, CoinAmount } from "@/components/coins/ami-coin";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { UNITS, type Task, type Unit } from "@/lib/tasks/catalog";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

// A peek at three real tasks. Nothing here is saved: coins are earned in a connected child space.
const PEEK = ["wash-hands", "brush-teeth", "tidy-room"];
const TINT: Record<Unit["color"], string> = { mint: "bg-[#dff4ea]", peach: "bg-[#fff0d1]", lavender: "bg-[#efeafb]", blue: "bg-[#dff1f0]" };
const picks = UNITS.flatMap((u) => u.tasks.filter((tk) => PEEK.includes(tk.id)).map((task) => ({ task, unit: u })));

function PeekDialog({ pick, onClose }: { pick: { task: Task; unit: Unit } | null; onClose: () => void }) {
  const { t } = useI18n();
  const voice = useAmiVoice();
  return <AnimatePresence>
    {pick && <motion.div className="fixed inset-0 z-40 overflow-y-auto bg-[#183334]/45 p-2 backdrop-blur-sm sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.section role="dialog" aria-modal="true" aria-labelledby="peek-title" className="mx-auto my-2 w-full max-w-3xl rounded-[30px] bg-[var(--paper)] p-4 shadow-2xl sm:my-6 sm:p-6" initial={{ y: 40, scale: .97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
        <div className="flex items-start gap-3"><span className="grid size-16 place-items-center rounded-[20px] bg-white shadow-sm"><Sticker id={pick.task.id} size={52} /></span><div className="flex-1"><p className="text-sm font-bold text-[#64827a]">{t("task.watch")}</p><h2 id="peek-title" className="text-2xl">{t(`task.${pick.task.id}` as MessageKey)}</h2></div><button autoFocus onClick={onClose} aria-label={t("common.close")} className="grid size-11 place-items-center rounded-full bg-white text-xl shadow-sm active:scale-95">×</button></div>
        <div className="mt-4"><TutorialPlayer task={pick.task} color={pick.unit.color} onStepSpeak={(text) => voice.say(text)} /></div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#6d5216] shadow-sm">{t("task.reward")}: <AmiCoin size={24} spin /> {pick.task.coins} {t("coin.name")}</span><Link href="/register" className="btn-3d btn-teal rounded-full px-5 py-3 text-sm">{t("cta.getStarted")}</Link></div>
        <p className="mt-3 text-center text-[11px] text-[#8a9690]">{t("kdialog.note")}</p>
      </motion.section>
    </motion.div>}
  </AnimatePresence>;
}

export default function KidsPage() {
  const { t } = useI18n();
  const [selected, setSelected] = useState<{ task: Task; unit: Unit } | null>(null);
  // /kids?open=<task> opens that task straight away (used by the Adventures tab)
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("open");
    const found = picks.find((p) => p.task.id === id);
    if (found) setSelected(found);
  }, []);
  return <div className="pb-5">
    <AmiGreeting />
    <section id="adventures" className="mt-9 scroll-mt-6 sm:mt-11" aria-labelledby="adventures-heading"><div className="mb-4 flex items-end justify-between"><h2 id="adventures-heading" className="text-2xl sm:text-[28px]">{t("kids.adv.title")} <span className="text-[#edae45]">✦</span></h2><span className="hidden text-xs font-medium text-[#88938d] sm:block">{t("kids.adv.hint")}</span></div>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{picks.map((p, i) => <motion.div key={p.task.id} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06, duration: .4, ease: [.23, 1, .32, 1] }}>
        <button onClick={() => setSelected(p)} className={`group chip-3d flex min-h-[176px] w-full flex-col items-start rounded-[28px] border-2 border-white/70 ${TINT[p.unit.color]} p-5 text-left`}>
          <span className="flex w-full items-start justify-between"><span className="grid size-16 place-items-center rounded-[20px] bg-white shadow-[0_3px_0_rgba(20,60,62,.08)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:scale-110" aria-hidden="true"><Sticker id={p.task.id} size={50} /></span><CoinAmount amount={p.task.coins} /></span>
          <span className="mt-4 font-display text-xl">{t(`task.${p.task.id}` as MessageKey)}</span>
          <span className="mt-1 flex w-full items-center justify-between text-sm font-semibold text-[#5d716c]"><span>{t(`task.${p.task.id}.d` as MessageKey)}</span><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-white/80 transition-transform group-hover:translate-x-1">▶</span></span>
        </button>
      </motion.div>)}</div></section>
    <section className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-[1.1fr_.9fr]"><ProgressSummary /><div className="flex flex-col gap-3"><CoinBalance /><Link href="/kids/rewards" className="group chip-3d flex min-h-14 items-center justify-between rounded-full border-2 border-[#e7dfc9] bg-white px-5 text-sm font-bold text-[#415b51]"><span><Sticker id="gift" size={26} className="mr-2 align-middle" />{t("kids.seeRewards")}</span><span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">→</span></Link></div></section>
    <p className="mt-6 text-center text-[11px] text-[#89948d]">{t("kids.footer")}</p>
    <PeekDialog pick={selected} onClose={() => setSelected(null)} />
  </div>;
}
