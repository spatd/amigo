"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { updateDemoFamily } from "@/lib/demo/family-store";
import { journeys, type JourneyActivity } from "@/lib/demo/journeys";
import { PackBackpackLesson } from "@/components/skills/pack-backpack-lesson";
import { readSkillHistory } from "@/lib/skills/history";
import { packBackpackSkill } from "@/lib/skills/pack-backpack";
import type { SkillProgress } from "@/lib/skills/types";

export default function ChildAdventuresPage() {
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  const [active, setActive] = useState<JourneyActivity | null>(null);
  const [cheer, setCheer] = useState("");
  const [attempts, setAttempts] = useState<SkillProgress[]>([]);
  const [phase, setPhase] = useState<"discover" | "watch" | "try">("discover");
  const [selected, setSelected] = useState("");
  const completed = child?.completedAdventureIds ?? [];
  useEffect(() => {
    try { setAttempts(readSkillHistory(localStorage).attempts.filter((item) => item.skillId === packBackpackSkill.id)); } catch { setAttempts([]); }
    const id = new URLSearchParams(window.location.search).get("start");
    if (id) { const item = journeys.flatMap((journey) => journey.activities).find((activity) => activity.id === id); if (item) setActive(item); }
  }, []);
  const total = useMemo(() => journeys.reduce((sum, journey) => sum + journey.activities.length, 0), []);
  function finish(activity: JourneyActivity, reflection: string) {
    const isNew = !completed.includes(activity.id);
    updateDemoFamily((current) => ({ ...current, children: current.children.map((item) => item.id === child?.id ? { ...item, completedAdventureIds: isNew ? [...item.completedAdventureIds, activity.id] : item.completedAdventureIds, coins: item.coins + (isNew ? 5 : 0) } : item) }));
    setCheer(reflection === "help" ? "Asking for help is a great choice." : reflection === "again" ? "Trying again is a brave choice." : "You explored something new. That counts!");
    setActive(null); setPhase("discover"); setSelected("");
  }
  if (!ready) return <div className="min-h-80 animate-pulse rounded-[32px] bg-white p-10"/>;
  if (!child) return <div className="rounded-[32px] bg-[#dff3e9] p-8 text-center shadow-[var(--kids-shadow)]"><AmiMascot size="small" className="mx-auto" mood="curious"/><p className="mt-4 font-bold">Connect with your grown-up to see your adventures.</p><Link href="/child/connect" className="kids-press mt-4 inline-flex min-h-11 items-center rounded-full bg-[#167f78] px-5 font-bold text-white">Connect →</Link></div>;
  return <div className="kids-page-enter pb-5">
    <header className="relative overflow-hidden rounded-[32px] bg-[#dff3e9] p-5 sm:p-8"><div className="relative z-[1] max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.17em] text-[#608077]">A path made for you</p><h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Let’s explore, {child.name}!</h1><p className="mt-2 max-w-lg text-[#526f67]">Choose any little thing that feels right today. You can pause or ask for help whenever you like.</p><div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-[#41695e]">🌱 {completed.length} little {completed.length === 1 ? "step" : "steps"} tried <span className="text-[#9b8d6b]">·</span> {total} to explore</div></div><AmiMascot size="medium" className="absolute -bottom-5 right-1 hidden w-36 sm:block md:w-48" mood="happy" state="greeting"/></header>
    {cheer && <div role="status" className="mt-4 flex items-center gap-2 rounded-[22px] bg-[#e8f5e9] p-3 font-bold text-[#37685d]"><AmiMascot size="small" className="w-14" mood="proud" state="proud"/><span className="flex-1">{cheer}</span><Link href="/child/rewards" className="rounded-full bg-white px-4 py-2 text-sm">My rewards →</Link></div>}
    <div className="mt-6 space-y-5">{journeys.map((journey, ji) => <section key={journey.id} className={`path-journey path-${journey.color} overflow-hidden rounded-[30px] p-4 sm:p-6`}><div className="flex items-start gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-[17px] bg-white/80 text-2xl shadow-sm">{journey.icon}</span><div><h2 className="text-xl font-extrabold sm:text-2xl">{journey.title}</h2><p className="mt-1 text-sm text-[#5d746b]">{journey.description}</p></div><span className="ml-auto hidden rounded-full bg-white/65 px-3 py-1 text-xs font-bold text-[#617574] sm:block">Journey {ji + 1}</span></div>
      <ol className="path-nodes mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{journey.activities.map((activity, index) => { const isDone = completed.includes(activity.id) || (activity.skillId === packBackpackSkill.id && attempts.length > 0); return <li key={activity.id} className={`path-node ${isDone ? "is-done" : ""}`}><button onClick={() => { setActive(activity); setPhase(activity.skillId ? "try" : "discover"); setSelected(""); }} className="group flex min-h-[92px] w-full items-center gap-3 rounded-[23px] border border-white/75 bg-white/90 p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-offset-2"><span className={`grid size-14 shrink-0 place-items-center rounded-full text-2xl shadow-[inset_0_-3px_0_rgba(30,70,60,.08)] ${isDone ? "bg-[#d9f0d8]" : "bg-[#fff1ca]"}`}>{isDone ? "✓" : activity.icon}</span><span className="min-w-0 flex-1"><span className="block text-[10px] font-extrabold uppercase tracking-widest text-[#809087]">{isDone ? "Tried before" : "Whenever you’re ready"}</span><span className="mt-1 block font-extrabold leading-snug">{activity.title}</span></span><span className="text-xl text-[#8aa499] group-hover:translate-x-0.5" aria-hidden="true">→</span></button><span className="sr-only">{index + 1} of {journey.activities.length}</span></li>; })}</ol></section>)}</div>
    {active && <div className="fixed inset-0 z-30 overflow-y-auto bg-[#163a38]/55 p-2 backdrop-blur-sm sm:p-5"><div className="mx-auto my-2 max-h-[96vh] max-w-3xl overflow-y-auto sm:my-5">{active.skillId ? <PackBackpackLesson onExit={() => { setActive(null); try { setAttempts(readSkillHistory(localStorage).attempts.filter((item) => item.skillId === packBackpackSkill.id)); } catch {} }} onAttempt={() => { try { setAttempts(readSkillHistory(localStorage).attempts.filter((item) => item.skillId === packBackpackSkill.id)); } catch {} finish(active, "tried"); }} /> : <section role="dialog" aria-modal="true" aria-labelledby="activity-title" className="mx-auto w-full max-w-xl rounded-[32px] bg-[#fffdf8] p-5 shadow-2xl sm:p-7"><div className="flex items-center justify-between"><p className="rounded-full bg-[#e5f4eb] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#52786d]">{phase === "discover" ? "Ami has a little idea" : phase === "watch" ? "Let’s look together" : "Your turn"}</p><button onClick={() => setActive(null)} aria-label="Pause and leave" className="grid size-11 place-items-center rounded-full bg-[#f2f0e7] text-2xl">×</button></div>
      <div className="mt-4 grid place-items-center rounded-[26px] bg-[#e5f4eb] py-3"><AmiMascot size="small" className="w-28" mood={phase === "try" ? "excited" : "curious"} state={phase === "try" ? "happy" : "supportive"}/><div className="-mt-1 grid size-16 place-items-center rounded-[22px] bg-white text-4xl shadow-sm">{active.icon}</div></div>
      <h2 id="activity-title" className="mt-4 text-2xl font-extrabold">{phase === "discover" ? active.title : phase === "watch" ? "One little step at a time" : "What feels right?"}</h2><p className="mt-2 text-lg leading-relaxed text-[#526f67]">{phase === "discover" ? active.detail : phase === "watch" ? "Ami can show you, or you can ask someone you trust to do it with you. There is no one right way." : "You can point, choose, or tell someone. Asking for help is always okay."}</p>
      {phase === "try" && <div className="mt-4 grid grid-cols-2 gap-3">{["I’d like to try", "Show me", "Help me", "Not right now"].map((choice) => <button key={choice} onClick={() => setSelected(choice)} aria-pressed={selected === choice} className={`min-h-[58px] rounded-2xl border-2 px-3 font-bold ${selected === choice ? "border-[#167f78] bg-[#e5f4eb] text-[#126c65]" : "border-[#e7ece3] bg-white text-[#526f67]"}`}>{choice}</button>)}</div>}
      <div className="mt-5 flex flex-wrap gap-2">{phase === "discover" ? <button onClick={() => setPhase("watch")} className="min-h-12 flex-1 rounded-full bg-[#167f78] px-5 font-extrabold text-white">Let’s see →</button> : phase === "watch" ? <button onClick={() => setPhase("try")} className="min-h-12 flex-1 rounded-full bg-[#167f78] px-5 font-extrabold text-white">I’m ready →</button> : <><button onClick={() => finish(active, selected === "Help me" ? "help" : "tried")} className="min-h-12 flex-1 rounded-full bg-[#167f78] px-5 font-extrabold text-white">{selected === "Not right now" ? "Stop for now" : "That’s enough for now"}</button><button onClick={() => finish(active, "again")} className="min-h-12 rounded-full bg-[#fff0d3] px-5 font-bold text-[#684f21]">Try again later</button></>}</div><p className="mt-3 text-center text-xs text-[#89948d]">You’re in charge. You can stop whenever you want.</p></section>}</div></div>}
  </div>;
}
