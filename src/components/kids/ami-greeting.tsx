"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AmiMascot, type AmiState } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { VoiceToggle } from "@/components/ami/voice-toggle";
import { AmiMovesRow } from "@/components/ami/ami-moves";
import { useI18n } from "@/lib/i18n/provider";

const greetings = ["kgreet.0", "kgreet.1", "kgreet.2"] as const;

export function AmiGreeting({ name = "Maya" }: { name?: string }) {
  const { t } = useI18n();
  const [greeting, setGreeting] = useState(0);
  const [state, setState] = useState<AmiState>("greeting");
  const voice = useAmiVoice();

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(() => setState("idle"), state === "greeting" ? 3000 : 1600);
    return () => window.clearTimeout(timer);
  }, [state]);

  // "Let's explore": Ami points the way, says the next line, and the page scrolls to the adventures
  function explore() {
    const i = (greeting + 1) % greetings.length;
    setGreeting(i);
    voice.play("point");
    voice.say(t(greetings[i]));
    window.setTimeout(() => document.getElementById("adventures")?.scrollIntoView({ behavior: "smooth", block: "start" }), 900);
  }
  function hello() { setState("greeting"); voice.say(`${t("kgreet.title", { name })} ${t(greetings[greeting])}`); }

  return <section className="studio grain relative grid min-h-[320px] overflow-hidden rounded-[36px] sm:min-h-[360px] sm:grid-cols-[1.05fr_.95fr]" aria-label={t("ami.hi")}>
    <div className="relative z-[2] flex flex-col justify-center px-6 py-8 sm:px-10">
      <h1 className="text-4xl leading-[1.04] text-white sm:text-5xl">{t("kgreet.title", { name })}</h1>
      <AnimatePresence mode="wait">
        <motion.p key={greeting} className="mt-4 max-w-sm text-lg font-semibold leading-7 text-white/85" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .22 }}>{t(greetings[greeting])}</motion.p>
      </AnimatePresence>
      <div className="mt-6 flex items-center gap-3">
        <button onClick={explore} className="btn-3d btn-glow inline-flex min-h-12 items-center rounded-full px-6">{t("kgreet.cta")}</button>
        {voice.supported && <VoiceToggle enabled={voice.enabled} onToggle={voice.toggle} tone="light" />}
      </div>
      <div className="mt-5 [&_span]:text-white/80 [&_button]:min-h-9 [&_button]:text-xs"><AmiMovesRow onPlay={(a) => { voice.play(a); voice.say(t(`moves.${a}.say`)); }} actions={["clap", "dance", "twirl", "think"]} /></div>
    </div>
    <div className="relative min-h-[280px]">
      <div className="absolute inset-0 sm:-inset-y-4">
        <AmiMascot size="large" className="!h-full !w-full" state={state} cue={voice.cue} talking={voice.talking} utterance={voice.utterance} interactive onTap={hello} shadowColor="#1d625f" headroom={.6} assetAlt={t("ami.label")} />
      </div>
    </div>
  </section>;
}
