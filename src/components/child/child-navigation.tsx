"use client";

import { KidsTabBar, type NavItem } from "@/components/kids/kids-navigation";

const items: NavItem[] = [
  { label: "tab.home", href: "/child", icon: "home" },
  { label: "tab.path", href: "/child/adventures", icon: "path", match: (p) => p.startsWith("/child/adventures") },
  { label: "tab.rewards", href: "/child/rewards", icon: "gift" },
  { label: "tab.me", href: "/child/profile", icon: "heart", match: (p) => ["/child/profile", "/child/skills", "/child/learning-preferences"].some((x) => p.startsWith(x)) },
];

export function ChildNavigation() {
  return <KidsTabBar items={items} layoutId="child-nav-pill" />;
}
