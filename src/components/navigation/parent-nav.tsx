"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { Icon } from "@/components/ui/icons";

const links = [["Overview", "/parent", "home"], ["My children", "/parent/children", "people"], ["Achievements", "/parent/achievements", "trophy"], ["Rewards", "/parent/rewards", "gift"], ["Observations", "/parent/observations", "note"], ["Settings", "/parent/settings", "cog"]];

export function ParentNav() {
  const pathname = usePathname();
  return <aside className="flex w-full flex-col justify-between gap-6 border-b border-[var(--line)] bg-white p-5 md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:p-6">
    <div>
      <Link href="/"><Wordmark /></Link>
      <nav aria-label="Parent navigation" className="mt-6 flex gap-1 overflow-x-auto md:mt-10 md:flex-col">{links.map(([label, href, icon]) => {
        const active = pathname === href;
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`relative flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-bold transition-colors ${active ? "text-[var(--ink)]" : "text-[#61757a] hover:bg-[var(--mint-wash)] hover:text-[var(--ink)]"}`}>
          {active && <motion.span layoutId="parent-nav-pill" className="absolute inset-0 rounded-2xl bg-[var(--mint-wash)] shadow-[inset_3px_0_0_var(--studio)]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
          <span className="relative"><Icon name={icon} className="size-5" /></span><span className="relative">{label}</span>
        </Link>;
      })}</nav>
    </div>
    <div className="hidden items-center gap-3 rounded-2xl bg-[var(--lilac-wash)] p-3.5 text-[13px] font-semibold leading-5 text-[var(--ink-soft)] md:flex"><AmiMascot size="small" className="w-11 shrink-0" />Progress grows best with encouragement, choice, and time.</div>
  </aside>;
}
