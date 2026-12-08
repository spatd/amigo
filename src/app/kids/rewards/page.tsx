"use client";

import { useState } from "react";
import Link from "next/link";

// Demonstration rewards only. There is no real wallet or redemption flow.
const rewards = [
  { icon: "🧁", title: "Make a treat together", cost: 15, tint: "bg-[#fff0d1]" },
  { icon: "🎨", title: "Choose a craft afternoon", cost: 20, tint: "bg-[#fbe7df]" },
  { icon: "📚", title: "Pick our bedtime story", cost: 10, tint: "bg-[#e5f0df]" },
];

export default function KidsRewardsPage() {
  const [picked, setPicked] = useState<string | null>(null);
  return <div className="mx-auto max-w-4xl"><Link href="/kids" className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm font-bold text-[#57746b] hover:bg-white">← My space</Link><header className="mt-5 rounded-[30px] bg-[#fff0ca] p-6 sm:p-9"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#8b7546]">Little things to look forward to</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My rewards <span>🎁</span></h1><p className="mt-3 text-[#756747]">Pick something fun to do with someone you love.</p><p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-[#4e422c]">✦ 24 demo coins <span className="text-xs font-medium text-[#8b7c5b]">just for fun</span></p></header><section className="mt-8"><h2 className="text-xl font-bold">Choose a happy moment</h2><div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward) => <article key={reward.title} className={`rounded-[25px] ${reward.tint} p-5`}><span className="grid size-12 place-items-center rounded-[16px] bg-white/80 text-2xl">{reward.icon}</span><h3 className="mt-5 min-h-12 text-lg font-bold">{reward.title}</h3><p className="mt-2 text-sm text-[#6b746a]">✦ {reward.cost} demo coins</p><button onClick={() => setPicked(reward.title)} className="mt-4 min-h-11 w-full rounded-full bg-white text-sm font-bold text-[#4c6559] transition hover:bg-white">This sounds lovely</button>{picked === reward.title && <p role="status" className="mt-2 text-center text-xs font-semibold text-[#5d6b5f]">Demo reward. No coins were spent.</p>}</article>)}</div></section><p className="mt-6 text-center text-xs text-[#8a938b]">Demo rewards only. No coins are spent or saved here.</p></div>;
}
