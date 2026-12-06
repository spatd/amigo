"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [["Home", "/child", "⌂"], ["Adventure Path", "/child/adventures", "✦"], ["Rewards", "/child/rewards", "★"]];
export function ChildNavigation() {
  const pathname = usePathname();
  return <nav aria-label="Kids navigation" className="kids-child-nav fixed inset-x-0 bottom-0 z-20 border-t border-[#e8e1cd] bg-[#fffdf5]/95 px-2 pb-[max(.5rem,env(safe-area-inset-bottom))] pt-2 shadow-[0_-8px_24px_rgba(24,51,52,.055)] backdrop-blur-md"><div className="mx-auto flex max-w-xl justify-around">{links.map(([label, href, icon]) => <Link key={href} href={href} aria-current={pathname === href || (href === "/child/adventures" && pathname.startsWith("/child/adventures")) ? "page" : undefined} className={`flex min-h-[60px] min-w-[88px] flex-col items-center justify-center gap-0.5 rounded-[19px] px-3 text-[11px] font-extrabold transition ${pathname === href || (href === "/child/adventures" && pathname.startsWith("/child/adventures")) ? "bg-[#dff3e9] text-[#126c65]" : "text-[#596f66] hover:bg-[#f4f1e8]"}`}><span aria-hidden="true" className="text-[23px] leading-6">{icon}</span>{label}</Link>)}</div></nav>;
}
