import { ParentNav } from "@/components/navigation/parent-nav";

export function ParentShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--paper)] md:flex">
    <ParentNav />
    <div className="min-w-0 flex-1">
      <header className="flex items-center justify-between border-b border-[var(--line)] bg-[var(--paper)]/80 px-6 py-4 backdrop-blur md:px-10"><span className="rounded-full bg-[var(--glow)] px-3 py-1 text-xs font-extrabold text-[var(--ink)]">Parent space · demo</span><span className="grid size-10 place-items-center rounded-full bg-[var(--lilac)] font-display text-base text-[var(--ink)]">J</span></header>
      <main className="kids-page-enter mx-auto max-w-6xl px-5 py-9 md:px-10 md:py-12">{children}</main>
    </div>
  </div>;
}
