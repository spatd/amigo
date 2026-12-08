import { ParentNav, ParentTopBar } from "@/components/navigation/parent-nav";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { PageTransition } from "@/components/ui/page-transition";

export function ParentShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--paper)] md:flex">
    <ParentNav />
    <div className="min-w-0 flex-1">
      <ParentTopBar />
      <div className="flex justify-end px-6 pt-4 md:px-10"><LanguageSwitch id="parent-lang" /></div>
      <main className="mx-auto max-w-6xl px-5 pb-9 pt-4 md:px-10 md:pb-12"><PageTransition>{children}</PageTransition></main>
    </div>
  </div>;
}
