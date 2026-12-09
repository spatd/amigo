"use client";

import { AnimatePresence, motion } from "motion/react";
import { Sticker } from "@/components/stickers/sticker";
import { CoinAmount } from "@/components/coins/ami-coin";
import { claimCustomTask, claimToday, type DemoChild, type DemoFamily } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";

/** Tasks a parent made up for this family. The child taps "Done", the parent confirms, coins are paid. */
export function FamilyTasks({ child, family, onClaim }: { child: DemoChild; family: DemoFamily; onClaim?: () => void }) {
  const { t } = useI18n();
  const tasks = family.customTasks ?? [];
  if (!tasks.length) return null;
  return <section aria-labelledby="family-tasks" className="mt-6 rounded-[30px] bg-[#fff6e6] p-4 shadow-[var(--kids-shadow)] sm:p-5">
    <div className="flex items-center gap-3"><Sticker id="hug" size={44} /><div><h2 id="family-tasks" className="text-xl sm:text-2xl">{t("ftask.title")}</h2><p className="text-sm text-[#7a6a4c]">{t("ftask.lead")}</p></div></div>
    <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <AnimatePresence initial={false}>
        {tasks.map((task, i) => {
          const claim = claimToday(family, child.id, task.id);
          return <motion.li key={task.id} layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} className="flex items-center gap-3 rounded-[22px] bg-white p-3 shadow-sm">
            <motion.span whileHover={{ rotate: -8, scale: 1.08 }}><Sticker id={task.sticker} size={56} /></motion.span>
            <div className="min-w-0 flex-1"><p className="font-bold leading-snug">{task.title}</p><CoinAmount amount={task.coins} className="mt-1 text-xs" /></div>
            {claim?.status === "approved" ? <span className="rounded-full bg-[var(--mint-wash)] px-3 py-2 text-xs font-extrabold text-[#2f6b55]">✓ {t("ftask.paid")}</span>
              : claim ? <span className="rounded-full bg-[#fff4cf] px-3 py-2 text-center text-xs font-extrabold text-[#6d5216]">{t("ftask.waiting")}</span>
                : <motion.button whileTap={{ scale: .9 }} onClick={() => { if (claimCustomTask(child.id, task)) onClaim?.(); }} className="btn-3d btn-glow shrink-0 rounded-full px-4 py-2 text-sm">{t("ftask.done")}</motion.button>}
          </motion.li>;
        })}
      </AnimatePresence>
    </ul>
  </section>;
}
