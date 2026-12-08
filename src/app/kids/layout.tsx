import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { KidsNav } from "@/components/navigation/kids-nav";

export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--paper)] pb-28">
    <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8"><Link href="/kids" aria-label="AMIGO Kids home"><Wordmark /></Link><span className="rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[var(--ink-soft)] shadow-[0_2px_0_var(--line)]">Maya’s space</span></header>
    <main className="kids-page-enter mx-auto max-w-6xl px-4 pb-8 sm:px-8">{children}</main>
    <KidsNav />
  </div>;
}
