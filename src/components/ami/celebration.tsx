"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

const COLORS = ["#ffe27a", "#bfe8d2", "#d4cbef", "#f4b3bd", "#ffffff", "#7cc4c0"];

/** A short burst of sugar-sprinkle confetti. Change `burst` to fire again. */
export function Celebration({ burst }: { burst: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30 overflow-visible">
    <AnimatePresence>
      {burst > 0 && Array.from({ length: 26 }, (_, i) => {
        const a = (i / 26) * Math.PI * 2 + (burst % 7) * .3;
        const dist = 120 + ((i * 37) % 90);
        const star = i % 3 === 0;
        return <motion.span key={`${burst}-${i}`} className="absolute left-1/2 top-[45%]"
          initial={{ x: 0, y: 0, scale: .2, opacity: 1, rotate: 0 }}
          animate={{ x: Math.cos(a) * dist, y: Math.sin(a) * dist * .8 + 60, scale: [0.2, 1.1, .9], opacity: [1, 1, 0], rotate: (i % 2 ? 1 : -1) * 220 }}
          transition={{ duration: 1.1 + (i % 4) * .12, ease: [.15, .7, .3, 1] }}>
          {star
            ? <svg viewBox="0 0 24 24" className="size-4"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2l-6.1 3.4 1.4-6.8L2.2 9.1l6.9-.8z" fill={COLORS[i % COLORS.length]} /></svg>
            : <span className="block size-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />}
        </motion.span>;
      })}
    </AnimatePresence>
  </div>;
}
