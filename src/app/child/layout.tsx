import { ChildNavigation } from "@/components/child/child-navigation";
import { KidsHeader } from "@/components/kids/kids-header";
import { PageTransition } from "@/components/ui/page-transition";
import { CoinFlyLayer } from "@/components/coins/coin-fly";

export default function ChildLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-[var(--paper)] pb-28">
    <KidsHeader home="/child" labelKey="child.space" wide wallet />
    <main className="mx-auto max-w-7xl px-4 pb-8 sm:px-8"><PageTransition>{children}</PageTransition></main>
    <ChildNavigation />
    <CoinFlyLayer />
  </div>;
}
