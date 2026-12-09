"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/provider";
import { Glyph, Sticker } from "@/components/stickers/sticker";

// Demonstration rewards only. There is no real wallet or redemption flow.
const rewards = [
  { id: "treat", icon: "🧁", cost: 15, tint: "bg-[#fff0d1]" },
  { id: "craft", icon: "🎨", cost: 20, tint: "bg-[#fbe7df]" },
  { id: "story", icon: "📚", cost: 10, tint: "bg-[#e5f0df]" },
] as const;

export default function KidsRewardsPage() {
  const { t } = useI18n();
  const [picked, setPicked] = useState<string | null>(null);
  return <div className="mx-auto max-w-4xl">
    <Link href="/kids" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-[#57746b] hover:bg-white">← {t("goals.back")}</Link>
    <header className="grain mt-5 rounded-[30px] bg-[#fff0ca] p-6 sm:p-9"><p className="text-sm font-bold text-[#8b7546]">{t("krew.eyebrow")}</p><h1 className="mt-1 text-3xl sm:text-4xl">{t("krew.title")} <Sticker id="gift" size={40} motion="float" className="align-middle" /></h1><p className="mt-3 text-[#756747]">{t("krew.lead")}</p><p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-[#4e422c]">✦ {t("krew.coins", { n: 24 })} <span className="text-xs font-medium text-[#8b7c5b]">{t("krew.justFun")}</span></p></header>
    <section className="mt-8"><h2 className="text-xl">{t("krew.choose")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward, i) => <motion.article key={reward.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06, ease: [.23, 1, .32, 1] }} className={`kids-surface rounded-[25px] ${reward.tint} p-5`}>
        <span className="grid size-14 place-items-center rounded-[16px] bg-white/80"><Glyph e={reward.icon} size={44} /></span>
        <h3 className="mt-5 min-h-12 text-lg">{t(`reward.${reward.id}`)}</h3>
        <p className="mt-2 text-sm text-[#6b746a]">✦ {t("krew.coins", { n: reward.cost })}</p>
        <button onClick={() => setPicked(reward.id)} className="chip-3d mt-4 min-h-11 w-full rounded-full border-2 border-white bg-white text-sm font-bold text-[#4c6559]">{t("krew.cta")}</button>
        <AnimatePresence>{picked === reward.id && <motion.p role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-center text-xs font-semibold text-[#5d6b5f]">{t("krew.picked")}</motion.p>}</AnimatePresence>
      </motion.article>)}</div>
    </section>
    <p className="mt-6 text-center text-xs text-[#8a938b]">{t("krew.foot")}</p>
  </div>;
}
