"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const items = [["Home", "/kids", "⌂"], ["Adventures", "/kids/goals", "✦"], ["My wins", "/kids/achievements", "★"], ["Rewards", "/kids/rewards", "♧"]];
export function KidsNavigation() {
  const pathname = usePathname();
  return <nav aria-label="Your space" className="fixed inset-x-0 bottom-0 z-20 border-t border-[#eae6db] bg-[#fffdf8]/95 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md"><div className="mx-auto flex max-w-xl justify-around">{items.map(([name, href, icon]) => { const active = pathname === href; return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`flex min-h-[58px] min-w-[70px] flex-col items-center justify-center gap-0.5 rounded-[18px] px-3 text-[11px] font-bold transition ${active ? "bg-[#e5f4eb] text-[#167f78]" : "text-[#74817b] hover:bg-[#f4f1e8]"}`}><span aria-hidden="true" className="text-[22px] leading-6">{icon}</span>{name}</Link>; })}</div></nav>;
}
