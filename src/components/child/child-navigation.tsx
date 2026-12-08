"use client";

import { KidsTabBar, type NavItem } from "@/components/kids/kids-navigation";

const items: NavItem[] = [
  { label: "Home", href: "/child", icon: "home" },
  { label: "Adventure Path", href: "/child/adventures", icon: "path", match: (p) => p.startsWith("/child/adventures") },
  { label: "Rewards", href: "/child/rewards", icon: "gift" },
];

export function ChildNavigation() {
  return <KidsTabBar items={items} label="Kids navigation" layoutId="child-nav-pill" />;
}
