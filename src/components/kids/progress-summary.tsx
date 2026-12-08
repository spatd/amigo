"use client";

import { motion } from "motion/react";
import { CountUp } from "@/components/ui/count-up";
import { useI18n } from "@/lib/i18n/provider";

// Demo week: days Maya tried something. Not persisted.
const week = [true, true, false, true, true, false, false];

export function ProgressSummary() {
  const { t } = useI18n();
  const days = t("progress.days").split(",");
  const tried = week.filter(Boolean).length;
  return <section className="rounded-[30px] bg-[var(--ink)] p-6 text-white sm:p-7">
    <div className="flex items-start justify-between gap-4">
      <div><h2 className="text-2xl">{t("progress.title")}</h2><p className="mt-1 text-sm font-semibold text-white/65">{t("progress.sub", { n: tried })}</p></div>
      <span className="font-display text-5xl text-[var(--glow)]"><CountUp to={tried} /></span>
    </div>
    <ol className="mt-6 grid grid-cols-7 gap-2" aria-label={t("progress.sub", { n: tried })}>
      {week.map((done, i) => <motion.li key={i} className="flex flex-col items-center gap-1.5" initial={{ scale: .6, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 400, damping: 18, delay: .1 + i * .05 }}>
        <span className={`grid size-9 place-items-center rounded-full text-sm ${done ? "bg-[var(--glow)] text-[var(--ink)] shadow-[inset_0_-3px_0_var(--glow-lip)]" : "border-2 border-dashed border-white/25"}`} aria-label={done ? t("progress.tried") : t("progress.rest")}>{done ? "✓" : ""}</span>
        <span className="text-[11px] font-extrabold text-white/60">{days[i]}</span>
      </motion.li>)}
    </ol>
    <div className="mt-6">
      <div className="flex justify-between text-xs font-extrabold text-white/70"><span>{t("progress.next")}</span><span>{t("progress.coins", { a: 24, b: 30 })}</span></div>
      <div className="progress-track mt-2 bg-white/15"><motion.div className="progress-fill" initial={{ width: "0%" }} whileInView={{ width: "80%" }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [.2, .8, .3, 1], delay: .3 }} /></div>
    </div>
    <p className="mt-5 text-sm font-semibold text-white/80">{t("progress.foot")}</p>
  </section>;
}
