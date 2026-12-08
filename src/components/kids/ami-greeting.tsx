"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AmiMascot, type AmiState } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { VoiceToggle } from "@/components/ami/voice-toggle";

const greetings = ["Hey! Ready for a little adventure?", "What would you like to explore today?", "Want to try something new?"];

export function AmiGreeting() {
  const [greeting, setGreeting] = useState(0);
  const [state, setState] = useState<AmiState>("greeting");
  const voice = useAmiVoice();

  useEffect(() => {
    if (state === "idle") return;
    const t = window.setTimeout(() => setState("idle"), state === "greeting" ? 3000 : 1600);
    return () => window.clearTimeout(t);
  }, [state]);

  function next() {
    const i = (greeting + 1) % greetings.length;
    setGreeting(i);
    setState("happy");
    voice.say(greetings[i]);
  }
  function hello() { setState("greeting"); voice.say(`Hi, Maya! I'm Ami. ${greetings[greeting]}`); }

  return <section className="studio grain relative grid min-h-[300px] overflow-hidden rounded-[36px] sm:min-h-[340px] sm:grid-cols-[1.05fr_.95fr]" aria-label="Ami says hello">
    <div className="relative z-[2] flex flex-col justify-center px-6 py-8 sm:px-10">
      <h1 className="text-4xl leading-[1.04] text-white sm:text-5xl">Hi, Maya! <span className="whitespace-nowrap">I’m Ami.</span></h1>
      <AnimatePresence mode="wait">
        <motion.p key={greeting} className="mt-4 max-w-sm text-lg font-semibold leading-7 text-white/85" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .25 }}>{greetings[greeting]}</motion.p>
      </AnimatePresence>
      <div className="mt-6 flex items-center gap-3">
        <button onClick={next} className="btn-3d btn-glow inline-flex min-h-12 items-center rounded-full px-6">Let’s explore</button>
        {voice.supported && <VoiceToggle enabled={voice.enabled} onToggle={voice.toggle} tone="light" />}
      </div>
    </div>
    <div className="relative min-h-[260px]">
      <div className="absolute inset-0 sm:-inset-y-4">
        <AmiMascot size="large" className="!h-full !w-full" state={state} talking={voice.talking} utterance={voice.utterance} interactive onTap={hello} shadowColor="#1d625f" headroom={.3} />
      </div>
    </div>
  </section>;
}
