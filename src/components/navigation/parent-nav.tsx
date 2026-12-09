"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { Icon } from "@/components/ui/icons";
import { signOut } from "@/lib/demo/parent-auth";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const links: [MessageKey, string, string][] = [["pnav.overview", "/parent", "home"], ["pnav.children", "/parent/children", "people"], ["pnav.tasks", "/parent/tasks", "star"], ["pnav.rewards", "/parent/rewards", "gift"], ["pnav.history", "/parent/achievements", "trophy"], ["pnav.observations", "/parent/observations", "note"], ["pnav.settings", "/parent/settings", "cog"]];

export function ParentNav() {
  const pathname = usePathname();
  const { t } = useI18n();
  return <aside className="flex w-full flex-col justify-between gap-6 border-b border-[var(--line)] bg-white p-5 md:sticky md:top-0 md:h-screen md:w-64 md:border-b-0 md:border-r md:p-6">
    <div>
      <Link href="/"><Wordmark /></Link>
      <nav aria-label="Parent navigation" className="mt-6 flex gap-1 overflow-x-auto md:mt-10 md:flex-col">{links.map(([label, href, icon]) => {
        const active = pathname === href;
        return <Link key={href} href={href} aria-current={active ? "page" : undefined} className={`relative flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-[15px] font-bold transition-colors ${active ? "text-[var(--ink)]" : "text-[#61757a] hover:bg-[var(--mint-wash)] hover:text-[var(--ink)]"}`}>
          {active && <motion.span layoutId="parent-nav-pill" className="absolute inset-0 rounded-2xl bg-[var(--mint-wash)] shadow-[inset_3px_0_0_var(--studio)]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
          <span className="relative"><Icon name={icon} className="size-5" /></span><span className="relative">{t(label)}</span>
        </Link>;
      })}</nav>
    </div>
    <div className="hidden items-center gap-3 rounded-2xl bg-[var(--lilac-wash)] p-3.5 text-[13px] font-semibold leading-5 text-[var(--ink-soft)] md:flex"><AmiMascot size="small" className="w-11 shrink-0" />{t("pnav.tip")}</div>
  </aside>;
}

export function ParentTopBar({ name }: { name: string }) {
  const { t } = useI18n();
  const router = useRouter();
  return <header className="flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--paper)]/80 px-6 py-4 backdrop-blur md:px-10">
    <span className="rounded-full bg-[var(--glow)] px-3 py-1 text-xs font-extrabold text-[var(--ink)]">{t("pnav.badge")}</span>
    <div className="flex items-center gap-3">
      <Link href="/voices" className="hidden text-sm font-bold text-[var(--teal)] hover:underline sm:inline">{t("nav.voices")}</Link>
      <span className="hidden text-sm font-bold text-[var(--ink)] sm:inline">{name}</span>
      <span className="grid size-10 place-items-center rounded-full bg-[var(--lilac)] font-display text-base text-[var(--ink)]">{name.trim().charAt(0).toUpperCase() || "?"}</span>
      <button onClick={() => { signOut(); router.push("/login"); }} className="chip-3d rounded-full border-2 border-[var(--line)] bg-white px-3 py-1.5 text-sm font-bold">{t("auth.signOut")}</button>
    </div>
  </header>;
}
