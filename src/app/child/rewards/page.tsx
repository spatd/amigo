"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { Celebration } from "@/components/ami/celebration";
import { CountUp } from "@/components/ui/count-up";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { updateDemoFamily } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";

const rewards = [
  { id: "story", cost: 5, icon: "📚", tint: "bg-[#e5f0df]" },
  { id: "treat", cost: 10, icon: "🧁", tint: "bg-[#fff0d1]" },
  { id: "craft", cost: 15, icon: "🎨", tint: "bg-[#fbe7df]" },
] as const;

export default function ChildRewardsPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  const [message, setMessage] = useState("");
  const [burst, setBurst] = useState(0);
  const voice = useAmiVoice();
  function chooseReward(reward: typeof rewards[number]) {
    if (!child || child.coins < reward.cost || child.redeemedRewardIds.includes(reward.id)) return;
    updateDemoFamily((current) => ({ ...current, children: current.children.map((item) => item.id === child.id ? { ...item, coins: item.coins - reward.cost, redeemedRewardIds: [...item.redeemedRewardIds, reward.id] } : item) }));
    const text = t("crew.msg", { title: t(`reward.c.${reward.id}`) });
    setMessage(text);
    setBurst((b) => b + 1);
    voice.play("dance");
    voice.say(text);
  }
  if (!ready) return <div className="animate-pulse rounded-3xl bg-white p-10" />;
  if (!child) return <div className="rounded-[30px] bg-[var(--mint-wash)] p-8 text-center"><AmiMascot size="small" className="mx-auto w-24" mood="curious" /><p className="mt-4 font-bold">{t("crew.connect")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-4 inline-flex min-h-11 items-center rounded-full px-5">{t("road.connectCta")}</Link></div>;
  return <div className="pb-4">
    <section className="grain relative grid min-h-[260px] overflow-hidden rounded-[34px] bg-[#fff0ca] px-6 py-7 sm:grid-cols-[1fr_260px] sm:px-8">
      <span className="absolute -right-12 -top-20 size-64 rounded-full bg-[#ffdfa0]/70" />
      <div className="relative z-10 flex flex-col items-start justify-center"><p className="text-sm font-bold text-[#8a7546]">{t("crew.eyebrow")}</p><h1 className="mt-1 text-3xl sm:text-4xl">{t("crew.title")} 🎁</h1><p className="mt-2 max-w-md text-[#756747]">{t("crew.lead")}</p><div className="mt-5 inline-flex items-center gap-3 rounded-full bg-white px-5 py-3 text-xl font-extrabold text-[#554728] shadow-sm"><span className="coin-spark grid size-9 place-items-center rounded-full bg-[var(--glow)] text-lg">✦</span><CountUp to={child.coins} /> {t("coins.unit")}</div></div>
      <div className="relative hidden sm:block"><div className="absolute inset-0 -bottom-6"><AmiMascot size="large" className="!h-full !w-full" cue={voice.cue} talking={voice.talking} utterance={voice.utterance} headroom={.6} shadowColor="#c99a3a" /></div><Celebration burst={burst} /></div>
    </section>
    <AnimatePresence>{message && <motion.div role="status" initial={{ opacity: 0, y: -10, scale: .97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} className="mt-5 flex items-center gap-3 rounded-[24px] border border-[#cde7d7] bg-[var(--mint-wash)] p-4 shadow-[var(--kids-shadow)]"><AmiMascot size="small" className="w-16" /><div className="flex-1"><p className="text-sm font-extrabold text-[#608077]">{t("crew.dance")}</p><p className="mt-1 font-bold text-[#37685d]">{message}</p></div><span className="coin-spark grid size-11 place-items-center rounded-full bg-[var(--glow)] text-xl">✦</span></motion.div>}</AnimatePresence>
    <section className="mt-7"><div className="flex items-end justify-between gap-4"><h2 className="text-xl">{t("crew.chooseTitle")}</h2><p className="hidden text-sm text-[#738078] sm:block">{t("crew.chooseHint")}</p></div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward, i) => { const owned = child.redeemedRewardIds.includes(reward.id); const enough = child.coins >= reward.cost; return <motion.article key={reward.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .07, ease: [.23, 1, .32, 1] }} className="kids-surface adventure-card overflow-hidden rounded-[28px] border border-white/70 bg-white p-3 shadow-[var(--kids-shadow)]"><div className={`adventure-world min-h-36 ${reward.tint}`}><span className="adventure-world-icon">{reward.icon}</span></div><div className="p-3"><h3 className="min-h-12 text-lg">{t(`reward.c.${reward.id}`)}</h3><p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#fff4d6] px-3 py-1.5 text-sm font-extrabold text-[#705d34]"><span className="text-[#d99e26]">✦</span>{t("crew.cost", { n: reward.cost })}</p>
        <button disabled={owned || !enough} onClick={() => chooseReward(reward)} className={`mt-4 min-h-12 w-full rounded-full text-sm font-extrabold disabled:cursor-not-allowed ${owned ? "bg-[var(--mint-wash)] text-[#3e745f]" : enough ? "btn-3d btn-teal" : "bg-[#f2f2ec] text-[#849089]"}`}>{owned ? t("crew.owned") : enough ? t("crew.cta") : t("crew.need", { n: reward.cost - child.coins })}</button></div></motion.article>; })}</div>
    </section>
    <p className="mt-6 text-center text-xs text-[#8a938b]">{t("crew.foot")}</p>
  </div>;
}
