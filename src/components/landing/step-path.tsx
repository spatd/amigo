"use client";

import { motion, useReducedMotion } from "motion/react";

const steps = [
  { title: "Choose what matters", body: "Children explore goals around their interests and everyday life.", color: "var(--glow)", lip: "var(--glow-lip)", icon: <path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z" /> },
  { title: "Practise at their pace", body: "Small, personal activities make room for different ways of learning.", color: "var(--mint)", lip: "#8ccbab", icon: <path d="M4 18c3-1 5-4 6-8m0 0c1.5 3 4 5 8 5M10 10c0-3 2-5 4-6" /> },
  { title: "Celebrate beyond the screen", body: "Progress points toward confidence and real-world moments together.", color: "var(--lilac)", lip: "#a99bd8", icon: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /> },
];

export function StepPath() {
  const reduce = useReducedMotion();
  return <div className="relative mt-14">
    {/* the trail between the stops; drawn as it scrolls into view */}
    <svg aria-hidden="true" viewBox="0 0 1000 300" preserveAspectRatio="none" className="absolute inset-x-0 top-6 hidden h-[260px] w-full md:block">
      <motion.path d="M110 60 C 300 60, 300 240, 500 240 S 700 60, 890 60" fill="none" stroke="rgba(255,255,255,.28)" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 18"
        initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: .5 }} transition={{ duration: 1.4, ease: "easeInOut" }} />
    </svg>
    <ol className="relative grid gap-10 md:grid-cols-3 md:gap-6">
      {steps.map((s, i) => <motion.li key={s.title} className={`flex flex-col items-center text-center ${i === 1 ? "md:mt-[180px]" : ""}`}
        initial={reduce ? false : { opacity: 0, scale: .6, y: 24 }} whileInView={{ opacity: 1, scale: 1, y: 0 }} viewport={{ once: true, amount: .6 }}
        transition={{ type: "spring", stiffness: 260, damping: 16, delay: .25 + i * .35 }}>
        <span className="relative grid size-24 place-items-center rounded-full text-[var(--ink)]" style={{ background: s.color, boxShadow: `0 7px 0 ${s.lip}` }}>
          <svg viewBox="0 0 24 24" className="size-10" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{s.icon}</svg>
          <span className="absolute -right-1 -top-1 grid size-8 place-items-center rounded-full bg-white font-display text-sm text-[var(--ink)] shadow">{i + 1}</span>
        </span>
        <h3 className="mt-6 text-2xl text-white">{s.title}</h3>
        <p className="mt-2 max-w-[30ch] leading-7 text-white/70">{s.body}</p>
      </motion.li>)}
    </ol>
  </div>;
}
