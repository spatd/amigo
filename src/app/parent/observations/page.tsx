"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { packBackpackSkill } from "@/lib/skills/pack-backpack";
import { PARENT_OBSERVATIONS_KEY, readParentObservations } from "@/lib/skills/history";
import type { ParentObservation } from "@/lib/skills/types";

export default function ParentObservationsPage() {
  const { family, ready } = useDemoFamily();
  const [observations, setObservations] = useState<ParentObservation[]>([]);
  const [notice, setNotice] = useState("");
  useEffect(() => { try { setObservations(readParentObservations(localStorage)); } catch { setObservations([]); } }, []);
  const child = family.children.find((item) => item.id === family.activeChildId);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const entry: ParentObservation = { id: crypto.randomUUID(), skillId: packBackpackSkill.id, context: String(data.get("context")), tried: String(data.get("tried")), usefulSupport: String(data.get("support")), note: String(data.get("note")), createdAt: new Date().toISOString() };
    const next = [...observations, entry];
    localStorage.setItem(PARENT_OBSERVATIONS_KEY, JSON.stringify(next)); setObservations(next); event.currentTarget.reset(); setNotice("Observation saved separately from the child’s reflection.");
  }
  return <main className="mx-auto max-w-3xl px-5 py-8"><Link href="/parent" className="text-sm font-semibold text-[#167f78]">← Parent space</Link><p className="mt-5 text-xs font-bold uppercase tracking-widest text-[#789087]">Optional family note</p><h1 className="mt-2 text-3xl font-semibold">Real-life observation</h1><p className="mt-2 leading-6 text-[#617574]">Share one moment you noticed. This is separate from your child’s private skill reflection and does not prove mastery.</p>{ready && child && <form onSubmit={submit} className="mt-6 space-y-4 rounded-[28px] bg-white p-5 shadow-[var(--kids-shadow)]"><label className="block text-sm font-bold">Situation<select name="context" className="mt-1 block min-h-11 w-full rounded-xl border border-[#d7dfd0] bg-white px-3"><option>School</option><option>Walk</option><option>Short trip</option><option>Other</option></select></label><label className="block text-sm font-bold">What did {child.name} try?<textarea name="tried" required maxLength={500} className="mt-1 block min-h-20 w-full rounded-xl border border-[#d7dfd0] p-3"/></label><label className="block text-sm font-bold">What support seemed useful?<input name="support" maxLength={300} className="mt-1 block min-h-11 w-full rounded-xl border border-[#d7dfd0] px-3" placeholder="For example: looking at the checklist together"/></label><label className="block text-sm font-bold">A short note (optional)<textarea name="note" maxLength={500} className="mt-1 block min-h-20 w-full rounded-xl border border-[#d7dfd0] p-3"/></label><button className="min-h-12 rounded-full bg-[#167f78] px-5 font-bold text-white">Save observation</button>{notice && <p role="status" className="text-sm text-[#37685d]">{notice}</p>}</form>}{observations.length > 0 && <section className="mt-7"><h2 className="text-lg font-bold">Your saved observations</h2><ul className="mt-3 space-y-3">{observations.map((item) => <li key={item.id} className="rounded-2xl bg-[#fffdf8] p-4"><p className="text-xs font-bold uppercase text-[#718078]">{item.context} · {new Date(item.createdAt).toLocaleDateString()}</p><p className="mt-2 text-sm"><strong>What they tried:</strong> {item.tried}</p>{item.usefulSupport && <p className="mt-1 text-sm"><strong>Helpful support:</strong> {item.usefulSupport}</p>}{item.note && <p className="mt-1 text-sm text-[#617574]">{item.note}</p>}</li>)}</ul></section>}<p className="mt-5 text-xs text-[#819087]">Stored in this browser as parent observations, separately from child attempts.</p></main>;
}
