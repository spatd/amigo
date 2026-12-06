import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";

const links = [["Overview", "/parent", "⌂"], ["My children", "/parent/children", "♡"], ["Achievements", "/parent/achievements", "✳"], ["Rewards", "/parent/rewards", "☆"], ["Settings", "/parent/settings", "⚙"]];
export function ParentNav() {
  return <aside className="flex w-full flex-col justify-between border-b border-[#e6e8de] bg-[#fffdf8] p-5 md:min-h-screen md:w-64 md:border-r md:border-b-0 md:p-7">
    <div><Link href="/"><Wordmark /></Link><p className="mb-3 mt-12 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#879391]">Your space</p><nav aria-label="Parent navigation" className="flex gap-1 overflow-x-auto md:flex-col">{links.map(([label, href, icon]) => <Link key={href} href={href} className="flex shrink-0 items-center gap-3 rounded-2xl px-3 py-3 text-sm font-medium text-[#617574] hover:bg-[#edf6ef] hover:text-[#167f78]"><span aria-hidden="true" className="text-lg">{icon}</span>{label}</Link>)}</nav></div>
    <div className="hidden rounded-2xl bg-[#f3f0e6] p-4 text-xs leading-5 text-[#617574] md:block">A little reminder: progress grows best with encouragement, room to choose, and time.</div>
  </aside>;
}
