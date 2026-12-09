"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Sticker } from "@/components/stickers/sticker";
import { useI18n } from "@/lib/i18n/provider";
import { pop } from "@/lib/sfx";

type Star = { id: number; x: number; dur: number; kind: "star" | "apple" | "cupcake" };
const ROUND = 20;

/** Play with Ami: catch the falling stars for 20 seconds. Pure fun, no coins. */
export function StarGame({ onDone, onClose }: { onDone: (score: number) => void; onClose: () => void }) {
  const { t } = useI18n();
  const [stars, setStars] = useState<Star[]>([]);
  const [score, setScore] = useState(0);
  const [left, setLeft] = useState(ROUND);
  const [pops, setPops] = useState<{ id: number; x: number; y: number }[]>([]);
  const seq = useRef(0);
  const scoreRef = useRef(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const spawn = window.setInterval(() => {
      const kinds: Star["kind"][] = ["star", "star", "star", "apple", "cupcake"];
      setStars((s) => [...s.slice(-14), { id: ++seq.current, x: 8 + Math.random() * 84, dur: 2.6 + Math.random() * 1.6, kind: kinds[seq.current % kinds.length] }]);
    }, 620);
    const tick = window.setInterval(() => setLeft((l) => l - 1), 1000);
    return () => { window.clearInterval(spawn); window.clearInterval(tick); };
  }, []);
  useEffect(() => { if (left <= 0) { const id = window.setTimeout(() => doneRef.current(scoreRef.current), 900); return () => window.clearTimeout(id); } }, [left]);

  const catchStar = (s: Star, e: React.PointerEvent) => {
    if (left <= 0) return;
    const box = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    setPops((p) => [...p, { id: s.id, x: e.clientX - box.left, y: e.clientY - box.top }]);
    window.setTimeout(() => setPops((p) => p.filter((x) => x.id !== s.id)), 700);
    setStars((all) => all.filter((x) => x.id !== s.id));
    pop();
    scoreRef.current += 1;
    setScore(scoreRef.current);
  };

  return <motion.section role="dialog" aria-label={t("pet.game.title")} className="fixed inset-0 z-50 grid place-items-center bg-[#163a38]/55 p-3 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <motion.div className="relative h-[min(78vh,600px)] w-full max-w-xl overflow-hidden rounded-[32px] bg-[linear-gradient(180deg,#2c3468,#4b5aa8_60%,#8a8fd8)] shadow-2xl" initial={{ scale: .94, y: 20 }} animate={{ scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 360, damping: 28 }}>
      <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between p-4 text-white">
        <p className="font-display text-xl">{t("pet.game.title")}</p>
        <div className="flex items-center gap-2"><span className="rounded-full bg-white/20 px-3 py-1 font-black tabular-nums"><Sticker id="star" size={20} className="mr-1 align-middle" />{score}</span><span className="rounded-full bg-white/20 px-3 py-1 font-black tabular-nums">{Math.max(0, left)}s</span><button onClick={onClose} aria-label={t("task.close")} className="grid size-9 place-items-center rounded-full bg-white/20 text-xl">×</button></div>
      </div>
      <p className="absolute inset-x-0 top-16 z-10 text-center text-sm font-bold text-white/80">{t("pet.game.hint")}</p>
      <AnimatePresence>
        {stars.map((s) => <motion.button key={s.id} onPointerDown={(e) => catchStar(s, e)} aria-label={t("pet.game.catch")} className="absolute top-0 -translate-x-1/2 touch-none p-2" style={{ left: `${s.x}%` }}
          initial={{ y: -80, rotate: -20 }} animate={{ y: 640, rotate: 20 }} exit={{ scale: 1.6, opacity: 0 }} transition={{ duration: s.dur, ease: "linear" }}
          onAnimationComplete={() => setStars((all) => all.filter((x) => x.id !== s.id))}><Sticker id={s.kind} size={58} /></motion.button>)}
      </AnimatePresence>
      {pops.map((p) => <motion.span key={p.id} aria-hidden="true" className="pointer-events-none absolute font-display text-2xl text-[#ffe27a]" style={{ left: p.x, top: p.y }} initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -50 }} transition={{ duration: .7 }}>+1</motion.span>)}
      {left <= 0 && <motion.div className="absolute inset-0 z-20 grid place-items-center bg-black/20" initial={{ opacity: 0 }} animate={{ opacity: 1 }}><motion.p className="rounded-[24px] bg-white px-6 py-4 text-center font-display text-2xl text-[var(--ink)]" initial={{ scale: .6 }} animate={{ scale: 1 }}>{t("pet.game.result", { n: score })}</motion.p></motion.div>}
    </motion.div>
  </motion.section>;
}
