"use client";

import { useEffect, useMemo, useState } from "react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { backpackItems, packBackpackSkill } from "@/lib/skills/pack-backpack";
import type { SkillProgress } from "@/lib/skills/types";
import { SkillMedia } from "./skill-media";
import { appendAttempt } from "@/lib/skills/history";
import { defaultLearningPreferences, inferLearningPatterns, readLearningProfile } from "@/lib/skills/profile";
import { readSkillHistory } from "@/lib/skills/history";
import type { AdaptiveLearningProfile, LearningPreferences } from "@/lib/skills/types";

const initial = (outing: string): SkillProgress => ({ skillId: packBackpackSkill.id, outing, stepsVisited: [], stepsCompleted: [], stepsSkipped: [], stepsRevisited: [], supportByStep: {}, helpRequests: 0, retry: false, startedAt: new Date().toISOString() });

export function PackBackpackLesson({ onExit, preferredOuting, preferredSupport, onAttempt, reviewStepId }: { onExit: () => void; preferredOuting?: string; preferredSupport?: number; onAttempt?: () => void; reviewStepId?: string }) {
  const [index, setIndex] = useState(0);
  const [outing, setOuting] = useState(preferredOuting ?? "School");
  const [support, setSupport] = useState(preferredSupport ?? 1);
  const [helpText, setHelpText] = useState("");
  const [progress, setProgress] = useState<SkillProgress>(() => initial(preferredOuting ?? "School"));
  const [done, setDone] = useState(false);
  const [profile, setProfile] = useState<AdaptiveLearningProfile | null>(null);
  const [preview, setPreview] = useState(false);
  const step = packBackpackSkill.steps[index];

  useEffect(() => { try { const loaded = readLearningProfile(localStorage); const attempts = readSkillHistory(localStorage).attempts.filter((attempt) => attempt.skillId === packBackpackSkill.id); setProfile({ ...loaded, observed: inferLearningPatterns(attempts) }); if (reviewStepId) { const found = packBackpackSkill.steps.findIndex((item) => item.id === reviewStepId); if (found >= 0) setIndex(found); } } catch { setProfile(null); } }, [reviewStepId]);
  useEffect(() => { if (preferredSupport) setSupport(preferredSupport); }, [preferredSupport]);

  useEffect(() => {
    setProgress((p) => ({ ...p, stepsVisited: p.stepsVisited.includes(step.id) ? p.stepsVisited : [...p.stepsVisited, step.id], supportByStep: { ...p.supportByStep, [step.id]: support } }));
  }, [step.id, support]);

  function update(patch: Partial<SkillProgress>) { setProgress((p) => ({ ...p, ...patch })); }
  function save(reflection: string, retry = false) {
    const record = { ...progress, reflection, retry, completedAt: new Date().toISOString() };
    try { appendAttempt(localStorage, record); } catch { /* The current session can still finish if browser storage is unavailable. */ }
    onAttempt?.();
    setProgress(record); setDone(true);
  }
  function mark(completed: boolean) {
    const revisited = progress.stepsVisited.includes(step.id) ? [...new Set([...progress.stepsRevisited, step.id])] : progress.stepsRevisited;
    update(completed ? { stepsCompleted: [...new Set([...progress.stepsCompleted, step.id])], stepsRevisited: revisited } : { stepsSkipped: [...new Set([...progress.stepsSkipped, step.id])], stepsRevisited: revisited });
    if (index === packBackpackSkill.steps.length - 1) { setIndex(index); setDone(true); return; }
    setIndex(index + 1); setHelpText("");
  }
  const itemList = useMemo(() => backpackItems[outing] ?? [], [outing]);
  const supportNames = ["Full demonstration", "Visual guidance", "Small hint", "Independent try"];
  const preferences: LearningPreferences = profile?.explicit ?? defaultLearningPreferences;
  const largeText = profile?.accessibility.textSize === "large";
  const selectedPattern = profile?.observed;

  if (preview) return <section className="mx-auto max-w-3xl rounded-[30px] bg-white p-6 shadow-[var(--kids-shadow)]"><h2 className="text-2xl font-bold">Here are the steps</h2><p className="mt-2 text-[#617574]">Take a look first, or go back to one step at a time.</p><ol className="mt-5 space-y-3">{packBackpackSkill.steps.map((item, i) => <li key={item.id} className="flex items-start gap-3 rounded-2xl bg-[#f5f8f2] p-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-white font-bold">{i + 1}</span><div><p className="font-bold">{item.title}</p>{!preferences.oneStepAtATime && <p className="mt-1 text-sm text-[#617574]">{item.instruction}</p>}</div><button onClick={() => { setIndex(i); setPreview(false); }} className="ml-auto min-h-10 rounded-full px-3 font-bold text-[#167f78]">Open</button></li>)}</ol><div className="mt-5 flex gap-2"><button onClick={() => setPreview(false)} className="min-h-11 rounded-full bg-[#167f78] px-5 font-bold text-white">Start at first step</button><button onClick={onExit} className="min-h-11 rounded-full bg-[#f3f6ee] px-5 font-bold text-[#41695e]">Stop for now</button></div></section>;

  if (done) return <section className="mx-auto max-w-2xl rounded-[30px] bg-white p-6 text-center shadow-[var(--kids-shadow)] sm:p-9" aria-labelledby="reflection-title">
    <AmiMascot size="small" className="mx-auto" mood="proud" state="supportive"/><h2 id="reflection-title" className="mt-3 text-2xl font-bold">How did packing go?</h2><p className="mt-2 text-[#617574]">There is no wrong answer. Your experience helps us remember what works for you.</p>
    <div className="mt-5 grid gap-2 sm:grid-cols-2">{packBackpackSkill.reflectionChoices.map((choice) => <button key={choice} onClick={() => { if (choice === "I want to try again.") save(choice, true); else save(choice); }} className="kids-press min-h-12 rounded-2xl border border-[#cde4d8] bg-[#f4faf5] px-4 font-bold text-[#37685d]">{choice}</button>)}</div>
    <button onClick={onExit} className="mt-5 min-h-11 rounded-full px-5 font-bold text-[#52786d]">Pause and leave</button>
  </section>;

  return <section className={`mx-auto max-w-3xl rounded-[30px] bg-white p-4 shadow-[var(--kids-shadow)] sm:p-7 ${largeText ? "text-lg" : ""}`} aria-labelledby="skill-title">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-extrabold uppercase tracking-wider text-[#638276]">A real-life skill · {index + 1} of {packBackpackSkill.steps.length}</p><h2 id="skill-title" className="mt-1 text-2xl font-bold sm:text-3xl">{packBackpackSkill.title}</h2></div><button onClick={onExit} className="min-h-11 rounded-full bg-[#f3f6ee] px-4 font-bold text-[#41695e]">Pause / exit</button></div>
    <p className="mt-2 text-[#617574]">Goal: {packBackpackSkill.objective}</p>
    {preferences.previewWholeSequence && index === 0 && <button onClick={() => setPreview(true)} className="mt-3 min-h-10 rounded-full bg-[#fff0d3] px-4 text-sm font-bold text-[#684f21]">Preview all the steps</button>}
    {selectedPattern && (selectedPattern.visualHintRequests >= 2 || Object.values(selectedPattern.stepVisits).some((count) => count > 1) || Object.keys(selectedPattern.supportChoices).length > 0) && <PatternSuggestion patterns={selectedPattern} onSupport={(level) => setSupport(level)} onReview={(id) => { const found = packBackpackSkill.steps.findIndex((item) => item.id === id); if (found >= 0) setIndex(found); }} onVisual={() => setSupport(2)} />}
    <div className="mt-4 flex gap-1.5" aria-label={`Progress: step ${index + 1} of ${packBackpackSkill.steps.length}`}>{packBackpackSkill.steps.map((s, i) => <span key={s.id} className={`h-2 flex-1 rounded-full ${i <= index ? "bg-[#167f78]" : "bg-[#e7eee7]"}`} />)}</div>
    <div className={`mt-5 grid gap-5 ${preferences.pictures ? "md:grid-cols-[.8fr_1.2fr]" : "md:grid-cols-2"}`}><div><h3 className="text-xl font-bold">{step.title}</h3><p className={`mt-2 leading-relaxed text-[#41615a] ${largeText ? "text-xl" : "text-lg"}`}>{preferences.shortInstructions && preferences.oneStepAtATime ? step.action : step.instruction}</p>{profile?.accessibility.instructionDensity === "detailed" && <p className="mt-2 text-sm leading-6 text-[#617574]">{step.action} {step.alternatives[0]}.</p>}<div className="mt-4 flex items-center gap-3 rounded-2xl bg-[#eaf6ef] p-3"><AmiMascot size="small" className="w-16" mood={helpText ? "supportive" : "curious"} state={helpText ? "supportive" : "idle"}/><p className="text-sm font-semibold text-[#41695e]">{helpText || `Try: ${step.action}`}</p></div></div>{preferences.pictures && <SkillMedia media={step.media} title={step.title} large={profile?.explicit.pictures === true} shortText={preferences.shortInstructions}/>}</div>
    {preferences.audioExplanations && step.media.narration && profile?.accessibility.sound !== "off" && <audio controls className="mt-3 w-full" src={step.media.narration} aria-label={`Listen to ${step.title}`} />}
    {step.id === "ready" && index === 0 && <div className="mt-4 rounded-2xl bg-[#fff8e8] p-4"><label htmlFor="outing" className="font-bold">Where are you going?</label><select id="outing" value={outing} onChange={(e) => { setOuting(e.target.value); update({ outing: e.target.value }); }} className="ml-2 min-h-11 rounded-xl border border-[#d7dfd0] bg-white px-3"><option>School</option><option>Walk</option><option>Short trip</option></select></div>}
    {step.id === "check" && <div className="mt-4 rounded-2xl bg-[#fff8e8] p-4"><p className="font-bold">Your {outing.toLowerCase()} checklist</p><ul className="mt-3 flex flex-wrap gap-2">{itemList.map((item) => <li key={item} className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-[#41695e]">{item}</li>)}</ul></div>}
    <div className="mt-5 rounded-2xl border border-[#e5ece3] p-3"><div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">How much help would you like?</p><span className="rounded-full bg-[#eaf6ef] px-3 py-1 text-sm font-bold text-[#37685d]">{supportNames[support - 1]}</span></div><input aria-label="Choose support level" type="range" min="1" max="4" value={support} onChange={(e) => setSupport(Number(e.target.value))} className="mt-2 w-full accent-[#167f78]"/><div className="flex justify-between text-[11px] text-[#71877d]"><span>Show me</span><span>Try myself</span></div></div>
    <div className="mt-4 flex flex-wrap gap-2"><button onClick={() => setHelpText(step.media.explanation)} className="min-h-11 rounded-full bg-[#167f78] px-4 font-bold text-white">Show me again</button><button onClick={() => setHelpText(step.hint)} className="min-h-11 rounded-full bg-[#fff0d3] px-4 font-bold text-[#684f21]">Give me a hint</button><button onClick={() => { update({ helpRequests: progress.helpRequests + 1 }); setHelpText(`That’s okay. ${step.alternatives[0]}.`); }} className="min-h-11 rounded-full border border-[#bed9cb] px-4 font-bold text-[#37685d]">I need help</button><button onClick={() => setHelpText("Let’s pause. You can come back whenever you want.")} className="min-h-11 rounded-full border border-[#bed9cb] px-4 font-bold text-[#37685d]">Take a break</button></div>
    <div className="mt-5 flex flex-wrap justify-between gap-3 border-t border-[#edf0e9] pt-4"><div className="flex gap-2"><button disabled={index === 0} onClick={() => { const previous = packBackpackSkill.steps[index - 1]; setProgress((p) => ({ ...p, stepsRevisited: p.stepsVisited.includes(previous.id) ? [...new Set([...p.stepsRevisited, previous.id])] : p.stepsRevisited })); setIndex(Math.max(0, index - 1)); }} className="min-h-12 rounded-full bg-[#f3f6ee] px-5 font-bold text-[#41695e] disabled:opacity-40">← Back</button><select aria-label="Jump to a step" value={index} onChange={(e) => { const next = Number(e.target.value); const target = packBackpackSkill.steps[next]; if (progress.stepsVisited.includes(target.id)) update({ stepsRevisited: [...new Set([...progress.stepsRevisited, target.id])] }); setIndex(next); setHelpText(""); }} className="min-h-12 max-w-36 rounded-full border border-[#bed9cb] bg-white px-3 text-sm font-semibold text-[#41695e]">{packBackpackSkill.steps.map((item, i) => <option key={item.id} value={i}>{item.title}</option>)}</select></div><div className="flex flex-wrap gap-2"><button onClick={() => mark(false)} className="min-h-12 rounded-full border border-[#bed9cb] px-4 font-bold text-[#41695e]">Continue without doing it</button><button onClick={() => mark(true)} className="min-h-12 rounded-full bg-[#167f78] px-5 font-extrabold text-white">{preferences.extraTime ? "I’m ready · Continue →" : "I tried it · Continue →"}</button>{index === packBackpackSkill.steps.length - 1 && <button onClick={() => setDone(true)} className="min-h-12 rounded-full bg-[#f5c85d] px-5 font-extrabold text-[#43391f]">Finish and reflect</button>}</div></div>
    <div className="sr-only" aria-live="polite">Step {index + 1}: {step.title}. Support level {support}.</div>
  </section>;
}

function PatternSuggestion({ patterns, onSupport, onReview, onVisual }: { patterns: NonNullable<AdaptiveLearningProfile["observed"]>; onSupport: (level: number) => void; onReview: (id: string) => void; onVisual: () => void }) {
  const revisited = Object.entries(patterns.stepVisits).filter(([, count]) => count > 1).sort((a, b) => b[1] - a[1])[0];
  const support = Object.entries(patterns.supportChoices).sort((a, b) => b[1] - a[1])[0];
  if (revisited) { const name = packBackpackSkill.steps.find((item) => item.id === revisited[0])?.title ?? revisited[0]; return <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[#fff8e8] p-3"><p className="flex-1 text-sm font-semibold text-[#684f21]">You have visited “{name}” before. Want to review it?</p><button onClick={() => onReview(revisited[0])} className="min-h-10 rounded-full bg-white px-3 text-sm font-bold">Review</button></div>; }
  if (support && Number(support[0]) >= 1 && Number(support[0]) <= 4) return <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[#fff8e8] p-3"><p className="flex-1 text-sm font-semibold text-[#684f21]">You have often chosen { ["", "full demonstrations", "visual guidance", "small hints", "an independent try"][Number(support[0])]}. Want that ready?</p><button onClick={() => onSupport(Number(support[0]))} className="min-h-10 rounded-full bg-white px-3 text-sm font-bold">Use it</button></div>;
  if (patterns.visualHintRequests >= 2) return <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl bg-[#fff8e8] p-3"><p className="flex-1 text-sm font-semibold text-[#684f21]">Would you like visual guidance ready?</p><button onClick={onVisual} className="min-h-10 rounded-full bg-white px-3 text-sm font-bold">Show visuals</button></div>;
  return null;
}
