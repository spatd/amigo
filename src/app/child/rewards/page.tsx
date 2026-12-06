"use client";

import { useState } from "react";
import Link from "next/link";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { updateDemoFamily } from "@/lib/demo/family-store";

const rewards = [
  { id: "story", title: "Choose a bedtime story", cost: 5, icon: "📚", tint: "bg-[#e5f0df]" },
  { id: "treat", title: "Make a treat together", cost: 10, icon: "🧁", tint: "bg-[#fff0d1]" },
  { id: "craft", title: "Pick a craft afternoon", cost: 15, icon: "🎨", tint: "bg-[#fbe7df]" },
];

export default function ChildRewardsPage() {
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  const [message, setMessage] = useState("");
  function chooseReward(reward: typeof rewards[number]) {
    if (!child || child.coins < reward.cost || child.redeemedRewardIds.includes(reward.id)) return;
    updateDemoFamily((current) => ({ ...current, children: current.children.map((item) => item.id === child.id ? { ...item, coins: item.coins - reward.cost, redeemedRewardIds: [...item.redeemedRewardIds, reward.id] } : item) }));
    setMessage(`Lovely choice! “${reward.title}” is yours to enjoy. 💛`);
  }
  if (!ready) return <div className="animate-pulse rounded-3xl bg-white p-10"/>;
  if (!child) return <div className="rounded-[30px] bg-[#e5f4eb] p-8 text-center"><AmiMascot size="small" className="mx-auto" mood="curious"/><p className="mt-4 font-bold">Connect with your grown-up to see rewards.</p><Link href="/child/connect" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#167f78] px-5 font-bold text-white">Connect →</Link></div>;
  return <div className="kids-page-enter pb-4"><section className="relative grid min-h-[230px] overflow-hidden rounded-[34px] bg-[#fff0ca] px-6 py-7 sm:grid-cols-[1fr_220px] sm:px-8"><span className="absolute -right-12 -top-20 size-64 rounded-full bg-[#ffdfa0]/70"/><div className="relative z-10 flex flex-col items-start justify-center"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-[#8a7546]">Little things to look forward to</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Rewards <span>🎁</span></h1><p className="mt-2 max-w-md text-[#756747]">Pick a happy moment to enjoy with your grown-up.</p><div className="mt-5 inline-flex items-center gap-3 rounded-full bg-white px-5 py-3 text-xl font-extrabold text-[#554728] shadow-sm"><span className="coin-spark grid size-9 place-items-center rounded-full bg-[#f5c85d] text-lg">✦</span>{child.coins} coins <span className="text-[11px] font-bold uppercase tracking-wider text-[#837753]">· demo</span></div></div><div className="relative hidden items-end justify-center sm:flex"><AmiMascot size="medium" className="relative z-10 w-48" mood="happy"/><span className="absolute right-4 top-9 text-2xl text-[#edae45]">✦</span></div></section>{message && <div role="status" className="kids-page-enter mt-5 flex items-center gap-3 rounded-[24px] border border-[#cde7d7] bg-[#e5f4eb] p-4 shadow-[var(--kids-shadow)]"><AmiMascot size="small" className="ami-celebrate w-20" mood="excited"/><div className="flex-1"><p className="text-[11px] font-extrabold uppercase tracking-wider text-[#608077]">Ami’s happy dance</p><p className="mt-1 font-bold text-[#37685d]">{message}</p></div><span className="coin-spark grid size-11 place-items-center rounded-full bg-[#f5c85d] text-xl">✦</span></div>}<section className="mt-7"><div className="flex items-end justify-between gap-4"><div><p className="text-xs font-extrabold uppercase tracking-[.14em] text-[#839087]">Choose together</p><h2 className="mt-1 text-xl font-bold">What sounds lovely?</h2></div><p className="hidden text-sm text-[#738078] sm:block">Small moments make the best rewards.</p></div><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward) => { const owned = child.redeemedRewardIds.includes(reward.id); const enough = child.coins >= reward.cost; return <article key={reward.id} className={`kids-surface overflow-hidden rounded-[28px] border border-white/70 bg-white p-3 shadow-[var(--kids-shadow)]`}><div className={`adventure-world min-h-36 ${reward.tint}`}><span className="adventure-world-icon">{reward.icon}</span><span className="absolute right-5 top-4 text-lg text-white">✦</span></div><div className="p-3"><h3 className="min-h-12 text-lg font-bold">{reward.title}</h3><p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#fff4d6] px-3 py-1.5 text-sm font-extrabold text-[#705d34]"><span className="text-[#d99e26]">✦</span>{reward.cost} coins</p><button disabled={owned || !enough} onClick={() => chooseReward(reward)} className={`kids-press mt-4 min-h-12 w-full rounded-full text-sm font-extrabold transition disabled:cursor-not-allowed ${owned ? "bg-[#e5f4eb] text-[#3e745f]" : enough ? "bg-[#167f78] text-white hover:bg-[#116a64]" : "bg-[#f2f2ec] text-[#849089]"}`}>{owned ? "Chosen · enjoy together ✓" : enough ? "Choose this reward" : `Need ${reward.cost - child.coins} more coins`}</button></div></article>; })}</div></section><p className="mt-6 text-center text-xs text-[#8a938b]">Demo rewards only · coins stay in this browser · no payments.</p></div>;
}
