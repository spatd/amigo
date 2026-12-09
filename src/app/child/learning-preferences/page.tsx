"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { defaultAccessibilityPreferences, defaultLearningPreferences, readLearningProfile, saveExplicitPreferences } from "@/lib/skills/profile";
import type { AccessibilityPreferences, LearningPreferences } from "@/lib/skills/types";
import { Glyph } from "@/components/stickers/sticker";

const learningLabels: { key: keyof LearningPreferences; label: string; icon: string; note?: string }[] = [
  { key: "pictures", label: "Pictures and visual instructions", icon: "🖼️" },
  { key: "shortInstructions", label: "Short written instructions", icon: "💬" },
  { key: "audioExplanations", label: "Audio explanations when available", icon: "🔈", note: "Audio only appears when a real recording is available." },
  { key: "videoDemonstrations", label: "Video demonstrations when available", icon: "📷", note: "Videos only appear when a real video is available." },
  { key: "oneStepAtATime", label: "One step at a time", icon: "👣" },
  { key: "previewWholeSequence", label: "See the whole sequence first", icon: "🗺️" },
  { key: "repeatInstructions", label: "Repeat instructions whenever I need", icon: "🔁" },
  { key: "extraTime", label: "Give me extra time before the next step", icon: "🌿" },
];

export default function LearningPreferencesPage() {
  const [preferences, setPreferences] = useState<LearningPreferences>(defaultLearningPreferences);
  const [accessibility, setAccessibility] = useState<AccessibilityPreferences>(defaultAccessibilityPreferences);
  const [saved, setSaved] = useState(false);
  useEffect(() => { try { const profile = readLearningProfile(localStorage); setPreferences(profile.explicit); setAccessibility(profile.accessibility); } catch { /* Accessible defaults are ready. */ } }, []);
  function updatePreference(key: keyof LearningPreferences, value: boolean) {
    const next = { ...preferences, [key]: value }; setPreferences(next); setSaved(false);
    try { saveExplicitPreferences(localStorage, next, accessibility); } catch { /* Settings still apply for this page visit. */ }
  }
  function updateAccessibility(key: keyof AccessibilityPreferences, value: AccessibilityPreferences[keyof AccessibilityPreferences]) {
    const next = { ...accessibility, [key]: value } as AccessibilityPreferences; setAccessibility(next); setSaved(false);
    try { saveExplicitPreferences(localStorage, preferences, next); } catch { /* Settings still apply for this page visit. */ }
  }
  return <div className={`mx-auto max-w-3xl pb-6 ${accessibility.textSize === "large" ? "text-lg" : ""} ${accessibility.highContrast ? "contrast-125" : ""}`}><header className="rounded-[30px] bg-[#e5f4eb] p-6 sm:p-8"><Link href="/child" className="text-sm font-bold text-[#52786d]">← My space</Link><p className="mt-4 text-xs font-extrabold uppercase tracking-wider text-[#608077]">Your learning companion</p><h1 className="mt-2 text-3xl font-bold sm:text-4xl">How I Like to Learn</h1><p className="mt-2 max-w-xl text-[#526f67]">These are your choices. They can change whenever you want. There are no right or wrong answers.</p></header>
    <section className="mt-5 rounded-[28px] bg-white p-5 shadow-[var(--kids-shadow)] sm:p-7"><h2 className="text-xl font-bold">What helps me learn?</h2><div className="mt-3 divide-y divide-[#edf0e9]">{learningLabels.map((item) => <label key={item.key} className="flex min-h-16 cursor-pointer items-center gap-3 py-3"><Glyph e={item.icon} size={40} /><span className="flex-1"><span className="block font-semibold">{item.label}</span>{item.note && <span className="mt-0.5 block text-xs text-[#718078]">{item.note}</span>}</span><input type="checkbox" checked={preferences[item.key]} onChange={(event) => updatePreference(item.key, event.target.checked)} className="size-5 accent-[#167f78]" /></label>)}</div><p className="mt-3 rounded-2xl bg-[#f5f8f2] p-3 text-sm text-[#617574]">Help, repeat, skip, and pause controls stay available whatever you choose.</p></section>
    <section className="mt-5 rounded-[28px] bg-white p-5 shadow-[var(--kids-shadow)] sm:p-7"><h2 className="text-xl font-bold">Make it comfortable</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><label className="font-semibold">Text size<select value={accessibility.textSize} onChange={(e) => updateAccessibility("textSize", e.target.value as AccessibilityPreferences["textSize"])} className="mt-1 block min-h-11 w-full rounded-xl border border-[#d7dfd0] bg-white px-3"><option value="standard">Standard</option><option value="large">Larger text</option></select></label><label className="font-semibold">Instruction detail<select value={accessibility.instructionDensity} onChange={(e) => updateAccessibility("instructionDensity", e.target.value as AccessibilityPreferences["instructionDensity"])} className="mt-1 block min-h-11 w-full rounded-xl border border-[#d7dfd0] bg-white px-3"><option value="concise">Concise</option><option value="detailed">More detail</option></select></label><label className="flex min-h-12 items-center gap-3 font-semibold"><input type="checkbox" checked={accessibility.reducedMotion} onChange={(e) => updateAccessibility("reducedMotion", e.target.checked)} className="size-5 accent-[#167f78]"/>Reduce motion</label><label className="flex min-h-12 items-center gap-3 font-semibold"><input type="checkbox" checked={accessibility.highContrast} onChange={(e) => updateAccessibility("highContrast", e.target.checked)} className="size-5 accent-[#167f78]"/>Clearer contrast</label><label className="font-semibold">Sound<select value={accessibility.sound} onChange={(e) => updateAccessibility("sound", e.target.value as AccessibilityPreferences["sound"])} className="mt-1 block min-h-11 w-full rounded-xl border border-[#d7dfd0] bg-white px-3"><option value="controls">Only play when I choose</option><option value="off">Sound off</option></select></label></div><div className="mt-5 rounded-2xl bg-[#fff8e8] p-4"><p className="font-bold">A little preview</p><p className={`${accessibility.textSize === "large" ? "text-xl" : "text-base"} ${accessibility.instructionDensity === "concise" ? "max-w-sm" : "max-w-none"} mt-2 leading-relaxed text-[#41695e]`}>Find your backpack. Put it somewhere comfortable. You can ask for help.</p><p className="mt-2 text-xs text-[#718078]">Your choices update as you select them{saved ? " · saved" : " · saved on this device"}.</p></div></section>
    <Link href="/child/skills" className="mt-5 inline-flex min-h-12 items-center rounded-full bg-[#167f78] px-5 font-bold text-white">Back to My Skills →</Link></div>;
}
