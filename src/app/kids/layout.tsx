import { KidsNav } from "@/components/navigation/kids-nav";
import { KidsHeader } from "@/components/kids/kids-header";
import { PageTransition } from "@/components/ui/page-transition";

export default function KidsLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--paper)] pb-28">
    <KidsHeader home="/kids" labelKey="kids.space" />
    <main className="mx-auto max-w-6xl px-4 pb-8 sm:px-8"><PageTransition>{children}</PageTransition></main>
    <KidsNav />
  </div>;
}
