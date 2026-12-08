"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Icon } from "@/components/ui/icons";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

export type NavItem = { label: MessageKey; href: string; icon: string; match?: (pathname: string) => boolean };

/** Bottom tab bar for the kids spaces. The active tab gets a sliding glow pill and a little icon hop. */
export function KidsTabBar({ items, layoutId }: { items: NavItem[]; layoutId: string }) {
  const pathname = usePathname();
  const { t } = useI18n();
  return <nav aria-label={t("tab.kidsLabel")} className="kids-child-nav fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(.6rem,env(safe-area-inset-bottom))] pt-2">
    <div className="mx-auto flex max-w-lg justify-around rounded-[26px] border border-[var(--line)] bg-white/90 p-1.5 shadow-[0_18px_40px_-16px_rgba(20,60,62,.35)] backdrop-blur-md">
      {items.map((item) => {
        const active = item.match ? item.match(pathname) : pathname === item.href;
        return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[20px] px-2 text-[11px] font-extrabold transition-colors ${active ? "text-[var(--ink)]" : "text-[#6b8079] hover:text-[var(--ink)]"}`}>
          {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-[20px] bg-[var(--glow)] shadow-[inset_0_-3px_0_var(--glow-lip)]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <motion.span className="relative" animate={active ? { y: [0, -5, 0], rotate: [0, -8, 0] } : { y: 0, rotate: 0 }} transition={{ duration: .45, ease: [.23, 1, .32, 1] }}><Icon name={item.icon} /></motion.span>
          <span className="relative">{t(item.label)}</span>
        </Link>;
      })}
    </div>
  </nav>;
}

const items: NavItem[] = [
  { label: "tab.home", href: "/kids", icon: "home" },
  { label: "tab.adventures", href: "/kids/goals", icon: "path" },
  { label: "tab.wins", href: "/kids/achievements", icon: "star" },
  { label: "tab.rewards", href: "/kids/rewards", icon: "gift" },
];

export function KidsNavigation() {
  return <KidsTabBar items={items} layoutId="kids-nav-pill" />;
}
