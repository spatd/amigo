import Link from "next/link";
import { ChildNavigation } from "@/components/child/child-navigation";

export default function ChildLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[#fffaf0] pb-24"><header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8"><Link href="/child" className="flex items-center gap-2 text-xl font-black tracking-[-.08em]" aria-label="AMIGO Kids home"><span className="grid size-9 place-items-center rounded-[13px] bg-[#f5c85d] text-sm tracking-normal">a</span>amigo<span className="text-[#167f78]">✿</span></Link><span className="rounded-full border border-[#eee9dc] bg-white/90 px-4 py-2 text-xs font-bold text-[#536e64]">My own space <span className="ml-1">☀️</span></span></header><main className="kids-page-enter mx-auto max-w-7xl px-4 pb-8 sm:px-8">{children}</main><ChildNavigation /></div>;
}
