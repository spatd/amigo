"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PackBackpackLesson } from "@/components/skills/pack-backpack-lesson";
import { packBackpackSkill } from "@/lib/skills/pack-backpack";
import { readSkillHistory } from "@/lib/skills/history";
import type { SkillProgress } from "@/lib/skills/types";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { recommendPractice } from "@/lib/skills/recommend-practice";
import { Sticker } from "@/components/stickers/sticker";

export default function ChildSkillsPage() {
  const [attempts, setAttempts] = useState<SkillProgress[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [start, setStart] = useState<{ outing?: string; support?: number } | null>(null);
  const refresh = useCallback(() => { try { setAttempts(readSkillHistory(localStorage).attempts.filter((item) => item.skillId === packBackpackSkill.id)); } catch { setAttempts([]); } }, []);
  useEffect(() => { refresh(); setLoaded(true); }, [refresh]);
  const advice = useMemo(() => recommendPractice(attempts), [attempts]);
  const stage = attempts.length === 0 ? "Discover" : attempts.length === 1 ? "Learning" : new Set(attempts.map((item) => item.outing)).size > 1 ? "Applying" : "Practicing";
  const contexts = [...new Set(attempts.map((item) => item.outing))];
  const milestones = [attempts.length > 0 && "You explored this skill", attempts.some((item) => item.helpRequests > 0) && "You asked for help", attempts.some((item) => item.retry) && "You chose to try again", contexts.length > 1 && "You practiced in different situations"].filter(Boolean) as string[];
  if (!loaded) return <div className="min-h-80 animate-pulse rounded-[32px] bg-white p-10"/>;
  if (start) return <div className="py-3"><PackBackpackLesson preferredOuting={start.outing} preferredSupport={start.support} onExit={() => { setStart(null); refresh(); }} onAttempt={refresh}/></div>;
  return <div className="kids-page-enter pb-5"><header className="rounded-[30px] bg-[#e5f4eb] p-6 sm:p-8"><Link href="/child" className="text-sm font-bold text-[#52786d]">← My space</Link><p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#608077]">Your journey · just for you</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">My Skills</h1><p className="mt-2 max-w-xl text-[#526f67]">Your progress is personal. Repeating, asking for help, and taking breaks are all part of learning.</p></header>
    <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_.8fr]"><section className="rounded-[28px] bg-white p-5 shadow-[var(--kids-shadow)] sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-wider text-[#758a7f]">Everyday Skills</p><h2 className="mt-1 flex items-center gap-2 text-2xl font-bold"><Sticker id="pack-backpack" size={40} motion="float" />{packBackpackSkill.title}</h2><p className="mt-2 text-sm text-[#617574]">{packBackpackSkill.objective}</p></div><span className="rounded-full bg-[#eaf6ef] px-3 py-2 text-sm font-bold text-[#37685d]">{stage}</span></div>
    <div className="mt-5 flex flex-wrap gap-2" aria-label="Skill journey stages">{["Discover", "Learning", "Practicing", "Applying", "Personal milestone"].map((name, i) => <span key={name} className={`rounded-full px-3 py-2 text-xs font-bold ${name === stage ? "bg-[#167f78] text-white" : "bg-[#f3f6ee] text-[#708278]"}`}><Sticker id={["sparkles", "sprout", "repeat", "globe", "star"][i]} size={20} className="mr-1 align-middle" />{name}</span>)}</div>
    {attempts.length === 0 ? <p className="mt-5 rounded-2xl bg-[#f7f8f1] p-4 text-sm text-[#617574]">Your skill journey starts when you choose to explore. There is no schedule to keep.</p> : <><div className="mt-5"><p className="text-sm font-bold">Situations you have explored</p><div className="mt-2 flex flex-wrap gap-2">{contexts.map((context) => <span key={context} className="rounded-full bg-[#fff3d8] px-3 py-2 text-sm font-semibold text-[#725b2b]"><Sticker id="pin" size={18} className="mr-1 align-middle" />{context}</span>)}</div></div><p className="mt-4 text-sm text-[#718078]">{attempts.length} {attempts.length === 1 ? "practice" : "practices"} saved · most recent {new Date([...attempts].sort((a,b)=>b.startedAt.localeCompare(a.startedAt))[0].startedAt).toLocaleDateString()}</p></>}
    <div className="mt-5 flex flex-wrap gap-2"><button onClick={() => setStart({})} className="min-h-12 rounded-full bg-[#167f78] px-5 font-extrabold text-white">{attempts.length ? "Practice again" : "Learn this skill"} →</button>{advice && attempts.length > 0 && <button onClick={() => setStart({ outing: advice.outing, support: advice.support })} className="min-h-12 rounded-full bg-[#fff0d3] px-4 font-bold text-[#684f21]">{advice.text}</button>}</div>
    </section><aside className="rounded-[28px] bg-white p-5 shadow-[var(--kids-shadow)] sm:p-6"><div className="flex items-center gap-3"><AmiMascot size="small" className="w-16" mood="supportive" state="supportive"/><div><h2 className="text-lg font-bold">Your little milestones</h2><p className="text-sm text-[#718078]">Things you have chosen along the way</p></div></div>{milestones.length ? <ul className="mt-4 space-y-2">{milestones.map((milestone) => <li key={milestone} className="rounded-2xl bg-[#eaf6ef] p-3 text-sm font-semibold text-[#41695e]"><Sticker id="sparkles" size={20} className="mr-1.5 align-middle" />{milestone}</li>)}</ul> : <p className="mt-4 rounded-2xl bg-[#f7f8f1] p-4 text-sm text-[#718078]">Your moments will appear here when you explore. Nothing to earn or finish.</p>}<p className="mt-4 text-xs leading-5 text-[#819087]">You are in charge. You can ask for help, repeat a step, or stop whenever you want.</p></aside></div></div>;
}
