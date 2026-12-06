"use client";

import Link from "next/link";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { Card } from "@/components/ui/card";

export default function ChildProfilePage() {
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  if (!ready) return <div className="animate-pulse rounded-3xl bg-white p-10"/>;
  if (!child) return <div className="rounded-[30px] bg-[#e5f4eb] p-8 text-center"><AmiMascot size="small" className="mx-auto" mood="curious"/><p className="mt-4 font-bold">Your grown-up can help you connect.</p><Link href="/child/connect" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-[#167f78] px-5 font-bold text-white">Connect →</Link></div>;
  return <div className="mx-auto max-w-2xl"><p className="text-xs font-bold uppercase tracking-widest text-[#759086]">A space that’s yours</p><h1 className="mt-2 text-3xl font-bold">My Profile <span>♡</span></h1><Card className="mt-6 flex items-center gap-5 bg-[#e5f4eb] p-6"><span className="grid size-20 place-items-center rounded-[26px] bg-white"><AmiMascot size="small" className="w-16"/></span><div><p className="text-xs font-bold uppercase tracking-wider text-[#678177]">My name</p><p className="mt-1 text-2xl font-bold">{child.name}</p><p className="mt-1 text-sm text-[#617574]">Connected with my grown-up ✓</p></div></Card><section className="mt-5 grid gap-4 sm:grid-cols-2"><Card className="bg-[#fff0d1]"><p className="text-sm text-[#796741]">My little wins</p><p className="mt-2 text-3xl font-bold">{child.completedAdventureIds.length}</p><p className="text-sm text-[#796741]">adventures tried</p></Card><Card className="bg-[#fbe7df]"><p className="text-sm text-[#8e6255]">My coins</p><p className="mt-2 text-3xl font-bold">{child.coins}</p><p className="text-sm text-[#8e6255]">demo coins</p></Card></section><p className="mt-5 rounded-2xl bg-white p-4 text-xs leading-5 text-[#78847c]">This demo profile is saved only in this browser. You can ask your grown-up to clear it from the browser’s local site data.</p></div>;
}
