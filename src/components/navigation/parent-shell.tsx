"use client";

import Link from "next/link";
import { ParentNav, ParentTopBar } from "@/components/navigation/parent-nav";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { PageTransition } from "@/components/ui/page-transition";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useParent } from "@/components/parent/use-parent";
import { useI18n } from "@/lib/i18n/provider";

export function ParentShell({ children }: { children: React.ReactNode }) {
  const { parent, ready } = useParent();
  const { t } = useI18n();
  if (!ready) return <div className="min-h-screen bg-[var(--paper)]" />;
  if (!parent) return <main className="min-h-screen bg-[var(--paper)] px-5 py-6 sm:px-8">
    <div className="mx-auto flex max-w-5xl items-center justify-between"><Link href="/"><Wordmark /></Link><LanguageSwitch id="gate-lang" /></div>
    <section className="mx-auto mt-14 max-w-lg rounded-[32px] bg-white p-8 text-center shadow-[var(--kids-shadow)]">
      <AmiMascot size="small" className="mx-auto w-24" />
      <h1 className="mt-5 text-3xl">{t("auth.gateTitle")}</h1>
      <p className="mt-2 text-[#617574]">{t("auth.gateLead")}</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3"><Link href="/login" className="btn-3d btn-teal rounded-full px-6 py-3">{t("auth.signIn")}</Link><Link href="/register?role=parent" className="btn-3d btn-glow rounded-full px-6 py-3">{t("auth.signUp")}</Link></div>
    </section>
  </main>;
  return <div className="min-h-screen bg-[var(--paper)] md:flex">
    <ParentNav />
    <div className="min-w-0 flex-1">
      <ParentTopBar name={parent.name} />
      <div className="flex justify-end px-6 pt-4 md:px-10"><LanguageSwitch id="parent-lang" /></div>
      <main className="mx-auto max-w-6xl px-5 pb-9 pt-4 md:px-10 md:pb-12"><PageTransition>{children}</PageTransition></main>
    </div>
  </div>;
}
