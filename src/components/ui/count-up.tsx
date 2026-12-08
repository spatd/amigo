"use client";

import { useEffect, useRef } from "react";
import { animate, useInView, useReducedMotion } from "motion/react";

/** A number that counts up once when it scrolls into view. */
export function CountUp({ to, from = 0, duration = .9 }: { to: number; from?: number; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!inView || reduce) { el.textContent = String(to); return; }
    const controls = animate(from, to, { duration, ease: [.23, 1, .32, 1], onUpdate: (v) => { el.textContent = String(Math.round(v)); } });
    return () => controls.stop();
  }, [inView, to, from, duration, reduce]);
  return <span ref={ref} className="tabular-nums">{to}</span>;
}
