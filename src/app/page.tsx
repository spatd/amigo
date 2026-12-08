import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { LandingHero } from "@/components/landing/landing-hero";
import { StepPath } from "@/components/landing/step-path";

export default function HomePage() {
  return <main className="min-h-screen overflow-x-clip">
    <LandingHero />

    <section id="how-it-works" className="relative -mt-10 bg-[var(--ink)] px-5 pb-24 pt-32 text-white md:-mt-16 md:px-8 md:pb-32 md:pt-40">
      <div className="mx-auto max-w-6xl">
        <h2 className="max-w-2xl text-4xl md:text-6xl">Support that starts with the child.</h2>
        <p className="mt-4 max-w-xl text-lg leading-8 text-white/70">Three small stops, walked at whatever pace feels right.</p>
        <StepPath />
      </div>
    </section>

    <section id="for-families" className="mx-auto grid max-w-6xl gap-5 px-5 py-20 md:grid-cols-[1.15fr_.85fr] md:px-8 md:py-28">
      <article className="grain relative overflow-hidden rounded-[32px] bg-[var(--mint-wash)] p-7 md:p-10">
        <AmiMascot size="small" className="w-20" />
        <h2 className="mt-6 text-3xl md:text-4xl">For kids: a space that’s theirs</h2>
        <p className="mt-3 max-w-md text-lg leading-8 text-[var(--ink-soft)]">Choose a goal, try a little adventure, and see your own wins. Ami is a friendly guide, and the choices stay yours.</p>
        <Link className="btn-3d btn-teal mt-7 inline-flex min-h-12 items-center rounded-full px-6" href="/register">Join with a grown-up</Link>
      </article>
      <article className="relative overflow-hidden rounded-[32px] bg-[var(--lilac-wash)] p-7 md:p-10">
        <span className="grid size-20 place-items-center rounded-[28%] bg-white text-[var(--ink)]" aria-hidden="true">
          <svg viewBox="0 0 24 24" className="size-9" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></svg>
        </span>
        <h2 className="mt-6 text-3xl md:text-4xl">For parents: thoughtful support</h2>
        <p className="mt-3 text-lg leading-8 text-[var(--ink-soft)]">Set up a supportive routine, choose rewards together, and see only the achievements your child decides to share.</p>
        <Link className="btn-3d btn-white mt-7 inline-flex min-h-12 items-center rounded-full border border-[var(--line)] px-6" href="/register">Get started as a parent</Link>
      </article>
    </section>

    <section id="privacy" className="px-5 pb-20 md:px-8">
      <div className="studio grain mx-auto flex max-w-6xl flex-col justify-between gap-6 rounded-[32px] p-7 md:flex-row md:items-center md:p-10">
        <div>
          <h2 className="text-3xl">A child’s story belongs to them.</h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-white/85">Private conversations stay private. Specialists only see what a family allows, and achievements are shared one at a time.</p>
        </div>
        <Link className="btn-3d btn-studio inline-flex min-h-12 shrink-0 items-center rounded-full px-6" href="/privacy">Read our privacy model</Link>
      </div>
    </section>

    <footer className="mx-auto flex max-w-6xl flex-col gap-3 border-t border-[var(--line)] px-5 py-8 text-sm text-[var(--muted)] md:flex-row md:items-center md:justify-between md:px-8">
      <Wordmark />
      <p>AMIGO is a support and learning platform, not a medical or diagnostic product.</p>
    </footer>
  </main>;
}
