"use client";

import Link from "next/link";
import { Card } from "@/components/ui/card";
import { useDemoFamily } from "@/components/demo/use-demo-family";

export default function ParentChildrenPage() {
  const { family, ready } = useDemoFamily();
  return <div><p className="text-xs font-bold uppercase tracking-widest text-[#82918a]">Your family</p><h1 className="mt-3 text-3xl font-semibold">Child profiles</h1><p className="mt-2 text-[#617574]">Each child has their own space. Add a profile from your <Link href="/parent" className="font-semibold text-[#167f78]">family overview</Link>.</p>{!ready ? <Card className="mt-8 animate-pulse"><div className="h-16 rounded bg-[#edf0e9]"/></Card> : family.children.length ? <div className="mt-8 grid gap-4 sm:grid-cols-2">{family.children.map((child) => <Card key={child.id} className="bg-[#e5f4eb]"><div className="flex items-center justify-between"><span className="grid size-12 place-items-center rounded-2xl bg-white text-2xl">🌼</span><span className={`rounded-full px-3 py-1 text-xs font-bold ${child.connected ? "bg-white text-[#34715d]" : "bg-[#fff0ca] text-[#806b3d]"}`}>{child.connected ? "Connected" : "Waiting to connect"}</span></div><h2 className="mt-4 text-xl font-semibold">{child.name}</h2><p className="mt-1 text-sm text-[#617574]">{child.completedAdventureIds.length} demo adventures tried</p><Link href="/parent" className="mt-4 inline-flex min-h-10 items-center rounded-full bg-white px-4 text-sm font-bold">Open family overview →</Link></Card>)}</div> : <Card className="mt-8 max-w-xl bg-[#fffdf8]"><span className="text-3xl">🌱</span><h2 className="mt-4 text-xl font-semibold">A child space will show up here</h2><p className="mt-2 text-sm leading-6 text-[#617574]">Create a profile, then share a connection code from the family overview.</p><Link href="/parent" className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#167f78] px-5 text-sm font-bold text-white">Go to family overview →</Link></Card>}</div>;
}
