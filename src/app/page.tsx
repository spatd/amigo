"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { LandingHero } from "@/components/landing/landing-hero";
import { StepPath } from "@/components/landing/step-path";
import { AmiMoves } from "@/components/ami/ami-moves";
import { useI18n } from "@/lib/i18n/provider";

export default function HomePage() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const rise = (delay = 0) => reduce ? {} : { initial: { opacity: 0, y: 28 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, amount: .3 }, transition: { duration: .55, ease: [.23, 1, .32, 1] as const, delay } };

  return <main className="min-h-screen overflow-x-clip">
    <LandingHero />

    <section id="how-it-works" className="relative -mt-10 bg-[var(--ink)] px-5 pb-24 pt-32 text-white md:-mt-16 md:px-8 md:pb-32 md:pt-40">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-2xl text-4xl md:text-6xl">{t("how.title")}</h2>
        <p className="mt-4 max-w-xl text-lg leading-8 text-white/70">{t("how.lead")}</p>
        <StepPath />
      </div>
    </section>

    <AmiMoves />

    <section id="for-families" className="mx-auto grid max-w-6xl gap-5 px-5 pb-20 md:grid-cols-[1.15fr_.85fr] md:px-8 md:pb-28">
      <motion.article {...rise()} className="grain relative overflow-hidden rounded-[32px] bg-[var(--mint-wash)] p-7 md:p-10">
        <AmiMascot size="small" className="w-20" />
        <h2 className="mt-6 text-3xl md:text-4xl">{t("families.kids.title")}</h2>
        <p className="mt-3 max-w-md text-lg leading-8 text-[var(--ink-soft)]">{t("families.kids.body")}</p>
        <Link className="btn-3d btn-teal mt-7 inline-flex min-h-12 items-center rounded-full px-6" href="/register">{t("families.kids.cta")}</Link>
      </motion.article>
      <motion.article {...rise(.08)} className="relative overflow-hidden rounded-[32px] bg-[var(--lilac-wash)] p-7 md:p-10">
        <span className="grid size-20 place-items-center rounded-[28%] bg-white text-[var(--ink)]" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></svg>
        </span>
        <h2 className="mt-6 text-3xl md:text-4xl">{t("families.parents.title")}</h2>
        <p className="mt-3 text-lg leading-8 text-[var(--ink-soft)]">{t("families.parents.body")}</p>
        <Link className="btn-3d btn-white mt-7 inline-flex min-h-12 items-center rounded-full border border-[var(--line)] px-6" href="/register">{t("families.parents.cta")}</Link>
      </motion.article>
    </section>

    <section id="privacy" className="px-5 pb-20 md:px-8">
      <motion.div {...rise()} className="studio grain mx-auto flex max-w-6xl flex-col justify-between gap-6 rounded-[32px] p-7 md:flex-row md:items-center md:p-10">
        <div>
          <h2 className="text-3xl">{t("band.title")}</h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-white/85">{t("band.body")}</p>
        </div>
        <Link className="btn-3d btn-studio inline-flex min-h-12 shrink-0 items-center rounded-full px-6" href="/privacy">{t("band.cta")}</Link>
      </motion.div>
    </section>

    <footer className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-[var(--line)] px-5 py-8 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between md:px-8">
      <Wordmark />
      <p>{t("footer.note")}</p>
    </footer>
  </main>;
}
