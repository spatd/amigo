"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Icon } from "@/components/ui/icons";

export type NavItem = { label: string; href: string; icon: string; match?: (pathname: string) => boolean };

/** Bottom tab bar for the kids spaces. The active tab gets a sliding glow pill. */
export function KidsTabBar({ items, label, layoutId }: { items: NavItem[]; label: string; layoutId: string }) {
  const pathname = usePathname();
  return <nav aria-label={label} className="kids-child-nav fixed inset-x-0 bottom-0 z-30 px-3 pb-[max(.6rem,env(safe-area-inset-bottom))] pt-2">
    <div className="mx-auto flex max-w-lg justify-around rounded-[26px] border border-[var(--line)] bg-white/90 p-1.5 shadow-[0_18px_40px_-16px_rgba(20,60,62,.35)] backdrop-blur-md">
      {items.map((item) => {
        const active = item.match ? item.match(pathname) : pathname === item.href;
        return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`relative flex min-h-[58px] flex-1 flex-col items-center justify-center gap-0.5 rounded-[20px] px-2 text-[11px] font-extrabold transition-colors ${active ? "text-[var(--ink)]" : "text-[#6b8079] hover:text-[var(--ink)]"}`}>
          {active && <motion.span layoutId={layoutId} className="absolute inset-0 rounded-[20px] bg-[var(--glow)] shadow-[inset_0_-3px_0_var(--glow-lip)]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative"><Icon name={item.icon} /></span>
          <span className="relative">{item.label}</span>
        </Link>;
      })}
    </div>
  </nav>;
}

const items: NavItem[] = [
  { label: "Home", href: "/kids", icon: "home" },
  { label: "Adventures", href: "/kids/goals", icon: "path" },
  { label: "My wins", href: "/kids/achievements", icon: "star" },
  { label: "Rewards", href: "/kids/rewards", icon: "gift" },
];

export function KidsNavigation() {
  return <KidsTabBar items={items} label="Your space" layoutId="kids-nav-pill" />;
}
