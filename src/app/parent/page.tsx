"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { makeConnectionCode, updateDemoFamily, type DemoChild } from "@/lib/demo/family-store";

const sampleGoals = ["Make my own snack", "Pack my school bag", "Help a plant grow"];

export default function ParentPage() {
  const { family, ready } = useDemoFamily();
  const [showAdd, setShowAdd] = useState(false);
  const [childName, setChildName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const child = useMemo(() => family.children.find((item) => item.id === (selectedId ?? family.activeChildId)) ?? family.children[0], [family.children, family.activeChildId, selectedId]);

  function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = childName.trim();
    if (!name) return;
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `child-${Date.now()}`;
    const child: DemoChild = { id, name, connectionCode: "", connected: false, createdAt: new Date().toISOString(), completedAdventureIds: [], coins: 0, redeemedRewardIds: [] };
    updateDemoFamily((current) => ({ ...current, children: [...current.children, child], activeChildId: id }));
    setSelectedId(id);
    setChildName("");
    setShowAdd(false);
    setNotice(`${name}’s space is ready. Generate a connection code when you’re ready.`);
  }

  function generateCode() {
    if (!child) return;
    let code = "";
    updateDemoFamily((current) => {
      code = makeConnectionCode(current.children);
      return { ...current, children: current.children.map((item) => item.id === child.id ? { ...item, connectionCode: code } : item) };
    });
    setNotice(`Connection code created for ${child.name}.`);
  }

  return <div>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><Badge>YOUR FAMILY SPACE · DEMO</Badge><h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">Welcome back, Jamie <span aria-hidden="true">☀️</span></h1><p className="mt-2 text-[#617574]">A little place to make room for your child’s next big step.</p></div><button onClick={() => setShowAdd((open) => !open)} className="min-h-12 rounded-full bg-[#167f78] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#116a64]">＋ Add Child</button></div>
    {notice && <p role="status" className="mt-5 rounded-2xl bg-[#e5f4eb] px-4 py-3 text-sm text-[#41685e]">{notice}</p>}
    {showAdd && <Card className="mt-6 max-w-xl bg-[#fffefb]"><div className="flex items-start justify-between"><div><p className="text-xs font-bold uppercase tracking-widest text-[#6a897e]">New child space</p><h2 className="mt-2 text-xl font-semibold">What should we call them?</h2></div><button aria-label="Close add child form" onClick={() => setShowAdd(false)} className="grid size-10 place-items-center rounded-full bg-[#f2f0e7] text-xl">×</button></div><form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={createProfile}><label className="sr-only" htmlFor="child-name">Child’s name</label><input id="child-name" value={childName} onChange={(event) => setChildName(event.target.value)} required maxLength={50} placeholder="Child’s first name" className="min-h-12 flex-1 rounded-2xl border border-[#e3e5dc] bg-white px-4 outline-none focus:border-[#167f78]"/><button className="min-h-12 rounded-full bg-[#f5c85d] px-5 font-bold text-[#43391f]">Create child space</button></form><p className="mt-3 text-xs text-[#85918a]">Demo profile only · saved in this browser.</p></Card>}
    {!ready ? <Card className="mt-8 animate-pulse"><div className="h-5 w-40 rounded bg-[#edf0e9]"/><div className="mt-4 h-16 rounded bg-[#edf0e9]"/></Card> : !child ? <section className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><Card className="flex flex-col items-start bg-[#e5f4eb] p-7 sm:p-9"><span className="grid size-14 place-items-center rounded-[18px] bg-white text-3xl">🌱</span><p className="mt-5 text-xs font-bold uppercase tracking-[.17em] text-[#5e8074]">A gentle first step</p><h2 className="mt-2 max-w-lg text-2xl font-semibold">Your child’s own space starts with you.</h2><p className="mt-3 max-w-lg leading-7 text-[#57736a]">Create their profile, then make a one-time demo code they can enter on their device to find their own AMIGO space.</p><button onClick={() => setShowAdd(true)} className="mt-6 min-h-12 rounded-full bg-[#167f78] px-5 font-bold text-white">＋ Create a child profile</button></Card><Card className="p-7"><h2 className="text-lg font-semibold">How connection works</h2><ol className="mt-5 space-y-4">{[["1", "Create a profile", "Give their space a name."], ["2", "Generate a code", "Only someone with your code can connect."], ["3", "Join together", "Enter the code in AMIGO Kids."]].map(([n, title, body]) => <li key={n} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff0ca] text-sm font-bold">{n}</span><div><p className="font-semibold">{title}</p><p className="mt-0.5 text-sm text-[#718078]">{body}</p></div></li>)}</ol><p className="mt-5 rounded-xl bg-[#f7f5ee] p-3 text-xs leading-5 text-[#78837c]">Demo connection works between tabs in this same browser. It does not create an online account.</p></Card></section> : <>
      {family.children.length > 1 && <label className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold">Child space<select value={child.id} onChange={(event) => setSelectedId(event.target.value)} className="rounded-full border-0 bg-[#f3f3eb] px-3 py-2"><option value="">Choose a child</option>{family.children.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
      <section className="mt-8 grid gap-4 md:grid-cols-3"><Card className="bg-[#e5f4eb]"><p className="text-sm text-[#52746e]">Connection</p><div className="mt-3 flex items-center gap-2"><span className={`size-2.5 rounded-full ${child.connected ? "bg-[#28a57d]" : "bg-[#f1b741]"}`}/><p className="text-2xl font-semibold">{child.connected ? "Connected" : "Waiting to connect"}</p></div><p className="mt-2 text-xs text-[#617574]">{child.connected ? `${child.name} has joined their space.` : "Your child can connect with their code."}</p></Card><Card className="bg-[#fff1d2]"><p className="text-sm text-[#76613d]">Child profile</p><p className="mt-3 text-2xl font-semibold">{child.name}</p><p className="mt-2 text-xs text-[#766f5f]">Their own AMIGO Kids space</p></Card><Card className="bg-[#fce9e2]"><p className="text-sm text-[#8a594b]">Little wins</p><p className="mt-3 text-3xl font-semibold">{child.completedAdventureIds.length} <span className="text-base font-normal">adventures</span></p><p className="mt-2 text-xs text-[#806f68]">Shared demo progress</p></Card></section>
      <section className="mt-7 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><Card><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-[#789087]">Their next steps</p><h2 className="mt-2 text-xl font-semibold">{child.name}’s goals</h2></div><Link href="/parent/children" className="text-sm font-semibold text-[#167f78]">Child profile →</Link></div><div className="mt-5 space-y-3">{sampleGoals.slice(0, child.connected ? 3 : 2).map((goal, index) => <div key={goal} className="flex items-center gap-3 rounded-2xl bg-[#f7f6f0] p-3"><span className="grid size-10 place-items-center rounded-xl bg-white text-xl">{["🥣", "🎒", "🪴"][index]}</span><div className="flex-1"><p className="text-sm font-semibold">{goal}</p><p className="mt-0.5 text-xs text-[#87928b]">Picked to explore · demo</p></div><span className="text-xs text-[#718078]">{index === 0 && child.completedAdventureIds.includes("snack") ? "Tried ✓" : "Ready"}</span></div>)}</div></Card><Card className="bg-[#fffdf8]"><p className="text-xs font-bold uppercase tracking-widest text-[#789087]">Stay connected</p><h2 className="mt-2 text-xl font-semibold">Child connection code</h2>{child.connectionCode ? <div className="mt-4 rounded-2xl border border-dashed border-[#d7ddcf] bg-[#f7f6f0] p-4 text-center"><p className="font-mono text-3xl font-bold tracking-[.2em] text-[#167f78]">{child.connectionCode}</p><p className="mt-2 text-xs text-[#77837b]">Share this demo code with {child.name}.</p></div> : <p className="mt-3 text-sm leading-6 text-[#718078]">Create a unique code so your child can connect to this profile.</p>}<button onClick={generateCode} className="mt-4 min-h-12 w-full rounded-full bg-[#167f78] px-5 text-sm font-bold text-white hover:bg-[#116a64]">{child.connectionCode ? "Generate a new connection code" : "Generate Child Connection Code"}</button><Link href="/child/connect" className="mt-3 flex min-h-11 items-center justify-center rounded-full border border-[#e1e5da] text-sm font-semibold text-[#4d6960] hover:bg-[#f7f6f0]">Open Child Connect demo →</Link><p className="mt-3 text-center text-[11px] text-[#89938c]">Code is local to this browser demo.</p></Card></section>
      <section className="mt-5 grid gap-4 sm:grid-cols-3"><Card className="flex items-center justify-between gap-4 bg-[#f4f0e4]"><div><p className="text-xs font-bold uppercase tracking-widest text-[#8a7c59]">Rewards together</p><h2 className="mt-2 text-lg font-semibold">Choose what feels special</h2><p className="mt-1 text-sm text-[#718078]">Set up little moments, not screen time.</p></div><Link href="/parent/rewards" className="shrink-0 rounded-full bg-white px-4 py-3 text-sm font-bold">View rewards →</Link></Card><Card className="flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#789087]">Optional note</p><h2 className="mt-2 text-lg font-semibold">Record an observation</h2><p className="mt-1 text-sm text-[#718078]">Keep one real-life moment separately.</p></div><Link href="/parent/observations" className="shrink-0 rounded-full bg-[#e5f4eb] px-4 py-3 text-sm font-bold">Add note →</Link></Card><Card className="flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-[#789087]">Family settings</p><h2 className="mt-2 text-lg font-semibold">Your privacy choices</h2><p className="mt-1 text-sm text-[#718078]">Sharing is specific and up to your child.</p></div><Link href="/parent/settings" className="shrink-0 rounded-full bg-[#e5f4eb] px-4 py-3 text-sm font-bold">Settings →</Link></Card></section>
    </>}
    <p className="mt-8 rounded-2xl bg-[#f3f0e6] p-4 text-xs leading-5 text-[#617574]">Demo mode · profile, connection, adventure progress, and rewards are stored in this browser only. No real sign-in or online child account is created.</p>
  </div>;
}
