"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot, type AmiState } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { VoiceToggle } from "@/components/ami/voice-toggle";

const HELLO = "Hi! I'm Ami. Want to explore something new with me today?";
const headline = ["Big", "steps", "start", "with", "their", "own", "little", "wins."];

function Cloud({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 120 64" aria-hidden="true" className={className}><path d="M24 58c-12 0-20-7-20-17s8-17 19-17c2-12 12-20 25-20 12 0 21 7 24 17 3-1 6-2 9-2 13 0 23 9 23 20 0 11-9 19-21 19z" fill="currentColor" /></svg>;
}

export function LandingHero() {
  const reduce = useReducedMotion();
  const [state, setState] = useState<AmiState>("idle");
  const [bubble, setBubble] = useState(false);
  const voice = useAmiVoice();

  // pointer parallax for the floating clouds
  const mx = useMotionValue(0), my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const near = { x: useTransform(sx, (v) => v * 28), y: useTransform(sy, (v) => v * 18) };
  const far = { x: useTransform(sx, (v) => v * -14), y: useTransform(sy, (v) => v * -9) };
  const word = { x: useTransform(sx, (v) => v * -10) };

  useEffect(() => {
    const t1 = window.setTimeout(() => setState("greeting"), reduce ? 200 : 1300);
    const t2 = window.setTimeout(() => setBubble(true), reduce ? 300 : 1700);
    const t3 = window.setTimeout(() => setState("idle"), reduce ? 2500 : 4300);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); window.clearTimeout(t3); };
  }, [reduce]);

  function greet() {
    setBubble(true);
    setState("greeting");
    voice.say(HELLO);
    window.setTimeout(() => setState("idle"), 3000);
  }

  return <section
    className="studio grain relative z-10 overflow-hidden rounded-b-[44px] md:rounded-b-[64px]"
    onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - .5); my.set((e.clientY - r.top) / r.height - .5); }}
  >
    <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 md:px-8">
      <Link href="/"><Wordmark light /></Link>
      <nav aria-label="Main navigation" className="hidden gap-8 text-[15px] font-bold text-white/85 md:flex"><a className="hover:text-white" href="#how-it-works">How it works</a><a className="hover:text-white" href="#for-families">For families</a><a className="hover:text-white" href="#privacy">Our approach</a></nav>
      <Link className="btn-3d btn-glow inline-flex min-h-11 items-center rounded-full px-5 text-sm" href="/register">Get started</Link>
    </header>

    <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-4 px-5 pb-14 pt-6 md:grid-cols-[1fr_1.05fr] md:px-8 md:pb-24 md:pt-10">
      <div className="relative z-10 max-w-xl">
        <h1 className="text-[44px] leading-[1.02] text-white md:text-[72px]" aria-label={headline.join(" ")}>
          {headline.map((w, i) => <motion.span key={i} aria-hidden="true" className="mr-[.22em] inline-block" initial={reduce ? false : { y: "60%", opacity: 0, rotate: 4 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 20, delay: .15 + i * .06 }}>{w}</motion.span>)}
        </h1>
        <motion.p className="mt-6 max-w-md text-lg leading-8 text-white/85" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .75, duration: .5 }}>
          A warm, personal space for children to explore what matters to them, practise everyday skills, and celebrate progress at their own pace.
        </motion.p>
        <motion.div className="mt-9 flex flex-wrap gap-3" initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .9, duration: .5 }}>
          <Link href="/register" className="btn-3d btn-glow inline-flex min-h-[52px] items-center rounded-full px-7 text-base">Get started</Link>
          <Link href="/kids" className="btn-3d btn-studio inline-flex min-h-[52px] items-center rounded-full px-7 text-base">Take a peek inside</Link>
        </motion.div>
        <p className="mt-5 text-sm font-semibold text-white/70">Built around choice, encouragement, and real life.</p>
      </div>

      <div className="relative mx-auto aspect-square w-full max-w-[560px]">
        <motion.span aria-hidden="true" style={reduce ? undefined : word} className="pointer-events-none absolute inset-x-[-20%] top-[14%] select-none text-center font-display text-[clamp(120px,22vw,300px)] font-bold leading-none tracking-[-.04em] text-white/[.13]">amigo</motion.span>
        <motion.div aria-hidden="true" style={reduce ? undefined : far} className="absolute left-[-4%] top-[46%] w-28 text-white/30"><Cloud className="drift" /></motion.div>
        <motion.div aria-hidden="true" style={reduce ? undefined : near} className="absolute left-[8%] top-[2%] w-36 text-white/45"><Cloud className="drift [animation-delay:-2s]" /></motion.div>
        <motion.div aria-hidden="true" style={reduce ? undefined : near} className="absolute bottom-[16%] right-[4%] w-20 text-[#ffe27a]/70"><Cloud className="drift [animation-delay:-4s]" /></motion.div>
        <span aria-hidden="true" className="twinkle absolute left-[18%] top-[8%] size-3 rounded-full bg-[var(--glow)] shadow-[0_0_18px_6px_rgba(255,226,122,.55)]" />
        <span aria-hidden="true" className="twinkle absolute right-[22%] top-[34%] size-2 rounded-full bg-white [animation-delay:-1.3s]" />

        <motion.div className="absolute inset-0" initial={reduce ? false : { opacity: 0, scale: .9, y: 30 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 120, damping: 16, delay: .35 }}>
          <AmiMascot size="large" className="!w-full" state={state} talking={voice.talking} utterance={voice.utterance} interactive onTap={greet} shadowColor="#1d625f" headroom={.3} />
        </motion.div>

        <motion.div className="absolute right-[0%] top-[4%] z-10 flex max-w-[230px] origin-bottom-left flex-col items-end md:right-[-2%] md:top-[12%]" initial={false} animate={bubble ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: .6, y: 10 }} transition={{ type: "spring", stiffness: 380, damping: 22 }}>
          <div className="rounded-[22px] rounded-bl-md bg-white px-4 py-3 text-[var(--ink)] shadow-[0_14px_30px_-12px_rgba(10,50,50,.45)]">
            <p className="font-display text-lg leading-snug">Hi, I’m Ami!</p>
            <p className="mt-0.5 text-sm font-semibold text-[var(--ink-soft)]">Tap me to say hello.</p>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <button onClick={greet} className="btn-3d btn-white inline-flex min-h-10 items-center gap-2 rounded-full px-4 text-sm">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg>
              Hear Ami
            </button>
            {voice.supported && <VoiceToggle enabled={voice.enabled} onToggle={voice.toggle} tone="light" />}
          </div>
        </motion.div>
      </div>
    </div>
  </section>;
}
