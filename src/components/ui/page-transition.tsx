"use client";

import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";

/** Each route slides up softly when it opens. No filter here: it would trap fixed dialogs inside the page. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  return <motion.div key={pathname} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .35, ease: [.23, 1, .32, 1] }}>
    {children}
  </motion.div>;
}
