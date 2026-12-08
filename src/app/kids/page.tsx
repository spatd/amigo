"use client";

import { useState } from "react";
import { AmiGreeting } from "@/components/kids/ami-greeting";
import { AdventureCard, type Adventure } from "@/components/kids/adventure-card";
import { CoinBalance } from "@/components/kids/coin-balance";
import { ProgressSummary } from "@/components/kids/progress-summary";

// Local demonstration content only. These activities, progress values and coins are not persisted.
const demoAdventures: Adventure[] = [
  { id: "snack", title: "Make a snack", prompt: "Pick something yummy", icon: "🥝", tint: "bg-[#fff0d1]", duration: "A few little steps", detail: "Let’s make a snack you like. You can choose what sounds tasty and take your time.", steps: ["Choose something you’d like to eat", "Get a plate and ask for help if you need it", "Make your snack and enjoy"] },
  { id: "backpack", title: "Pack my bag", prompt: "Get ready for tomorrow", icon: "🎒", tint: "bg-[#fbe7df]", duration: "A little getting-ready quest", detail: "Tomorrow-you will be happy you got ready. Want to see what belongs in your bag?", steps: ["Find your bag", "Pick the things you need", "Check your list — all done!"] },
  { id: "plant", title: "Help a plant grow", prompt: "A tiny nature mission", icon: "🪴", tint: "bg-[#e5f0df]", duration: "A sunny little moment", detail: "Plants grow with a little care. Let’s see how your leafy friend is doing today.", steps: ["Find a plant you like", "Check if its soil feels dry", "Give it a little water if it needs some"] },
];

function AdventureDialog({ adventure, onClose }: { adventure: Adventure | null; onClose: () => void }) {
  if (!adventure) return null;
  return <div className="fixed inset-0 z-40 flex items-end justify-center bg-[#183334]/40 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="adventure-title" className="w-full max-w-lg rounded-t-[30px] bg-white p-6 shadow-2xl sm:rounded-[30px] sm:p-8"><div className="flex items-start justify-between"><div><span className="grid size-14 place-items-center rounded-[19px] bg-[#e5f4eb] text-3xl" aria-hidden="true">{adventure.icon}</span><p className="mt-5 text-xs font-bold uppercase tracking-wider text-[#64827a]">A little adventure · demo</p><h2 id="adventure-title" className="mt-2 text-2xl font-bold">{adventure.title}</h2></div><button autoFocus onClick={onClose} aria-label="Close adventure" className="grid size-11 place-items-center rounded-full bg-[#f2f0e7] text-xl hover:bg-[#e8e5d9]">×</button></div><p className="mt-3 leading-7 text-[#617574]">{adventure.detail}</p><ol className="mt-5 space-y-3">{adventure.steps.map((step, i) => <li key={step} className="flex items-start gap-3 rounded-2xl bg-[#f4f3ea] p-3.5 text-sm"><span className="grid size-7 shrink-0 place-items-center rounded-full bg-white text-xs font-bold text-[#167f78]">{i + 1}</span><span className="pt-1">{step}</span></li>)}</ol><button onClick={onClose} className="mt-6 min-h-12 w-full rounded-full bg-[#167f78] text-sm font-bold text-white hover:bg-[#116a64]">Sounds good 💛</button><p className="mt-3 text-center text-[11px] text-[#8a9690]">Demo idea only · ask a grown-up if you’re unsure</p></section>
  </div>;
}

export default function KidsPage() {
  const [selected, setSelected] = useState<Adventure | null>(null);
  return <div className="pb-5">
    <AmiGreeting />
    <section className="mt-9 sm:mt-11" aria-labelledby="adventures-heading"><div className="mb-4 flex items-end justify-between"><div><p className="text-xs font-bold uppercase tracking-[.17em] text-[#83918b]">Choose what feels fun</p><h2 id="adventures-heading" className="mt-1 text-2xl font-bold tracking-tight sm:text-[28px]">My Adventures <span className="text-[#edae45]">✦</span></h2></div><span className="hidden text-xs font-medium text-[#88938d] sm:block">Pick one to explore</span></div><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{demoAdventures.map((adventure) => <AdventureCard key={adventure.id} adventure={adventure} onSelect={setSelected} />)}</div></section>
    <section className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-[1.1fr_.9fr]"><ProgressSummary /><div className="flex flex-col gap-3"><CoinBalance /><a href="/kids/rewards" className="group flex min-h-14 items-center justify-between rounded-full border border-[#e7dfc9] bg-white px-5 text-sm font-bold text-[#415b51] transition hover:border-[#d9c47f] hover:bg-[var(--paper)]"><span><span className="mr-2" aria-hidden="true">🎁</span>See my rewards</span><span aria-hidden="true" className="text-lg transition-transform group-hover:translate-x-1">→</span></a></div></section>
    <p className="mt-6 text-center text-[11px] text-[#89948d]">A demo space just for you · Ami’s words are friendly samples, not AI chat.</p>
    <AdventureDialog adventure={selected} onClose={() => setSelected(null)} />
  </div>;
}
