"use client";

import { motion } from "motion/react";

// Demo week: days Maya tried something. Not persisted.
const week = [["M", true], ["T", true], ["W", false], ["T", true], ["F", true], ["S", false], ["S", false]] as const;

export function ProgressSummary() {
  const tried = week.filter(([, done]) => done).length;
  return <section className="rounded-[30px] bg-[var(--ink)] p-6 text-white sm:p-7">
    <div className="flex items-start justify-between gap-4">
      <div><h2 className="text-2xl">Look at you go!</h2><p className="mt-1 text-sm font-semibold text-white/65">You tried something {tried} days this week.</p></div>
      <span className="font-display text-5xl text-[var(--glow)]">{tried}</span>
    </div>
    <ol className="mt-6 grid grid-cols-7 gap-2" aria-label="This week">
      {week.map(([day, done], i) => <motion.li key={i} className="flex flex-col items-center gap-1.5" initial={{ scale: .5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 400, damping: 18, delay: .1 + i * .05 }}>
        <span className={`grid size-9 place-items-center rounded-full text-sm ${done ? "bg-[var(--glow)] text-[var(--ink)] shadow-[inset_0_-3px_0_var(--glow-lip)]" : "border-2 border-dashed border-white/25"}`} aria-label={done ? "tried" : "rest day"}>{done ? "✓" : ""}</span>
        <span className="text-[11px] font-extrabold text-white/60">{day}</span>
      </motion.li>)}
    </ol>
    <div className="mt-6">
      <div className="flex justify-between text-xs font-extrabold text-white/70"><span>Next little reward</span><span>24 / 30 coins</span></div>
      <div className="progress-track mt-2 bg-white/15"><motion.div className="progress-fill" initial={{ width: "0%" }} animate={{ width: "80%" }} transition={{ duration: 1.1, ease: [.2, .8, .3, 1], delay: .3 }} /></div>
    </div>
    <p className="mt-5 text-sm font-semibold text-white/80">Every try counts. Your way, your pace.</p>
  </section>;
}
