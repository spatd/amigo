"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AmiMascot, type AmiState } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { VoiceToggle } from "@/components/ami/voice-toggle";
import { Celebration } from "@/components/ami/celebration";
import { demoAdventures } from "@/lib/demo/adventures";

type Props = { childName: string };

export function AmiCompanion({ childName }: Props) {
  const [state, setState] = useState<AmiState>("greeting");
  const [message, setMessage] = useState(`Hey, ${childName}! What would you like to explore today?`);
  const [choices, setChoices] = useState(["Explore something", "Try a new skill", "Just talk"]);
  const [listeningDemo, setListeningDemo] = useState(false);
  const [selectedAdventureId, setSelectedAdventureId] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const voice = useAmiVoice();
  const router = useRouter();

  useEffect(() => {
    if (state === "greeting") {
      const timer = window.setTimeout(() => setState("idle"), 3000);
      return () => window.clearTimeout(timer);
    }
    if (state !== "speaking" && state !== "thinking" && state !== "happy" && state !== "excited") return;
    const timer = window.setTimeout(() => setState("idle"), state === "thinking" ? 700 : 1800);
    return () => window.clearTimeout(timer);
  }, [state]);

  function reply(text: string, nextChoices: string[], mood: AmiState) {
    setMessage(text);
    setChoices(nextChoices);
    setState(mood);
    voice.say(text);
  }

  function respond(choice: string) {
    setListeningDemo(false);
    setState("thinking");
    window.setTimeout(() => {
      if (choice === "Explore something") reply("Ooh, look what we could find! Which one sounds fun?", ["Spot something growing", "Make a color picture", "Show me more"], "curious");
      else if (choice === "Try a new skill") reply("Let’s try a little everyday adventure. You can go at your own pace.", ["Make a snack", "Practice a hello", "Maybe later"], "supportive");
      else if (choice === "Just talk") reply("I’m here with you. Want to tell me about something, or ask for a little help?", ["I like making things", "This feels tricky", "Maybe later"], "listening");
      else if (choice === "This feels tricky") reply("That’s okay. We can make it smaller, do it together, or stop for now. You choose.", ["Make it smaller", "Maybe later", "Just talk"], "supportive");
      else if (choice === "Make it smaller") reply("Let’s try one tiny step. You can change your mind whenever you want.", ["Make a snack", "Practice a hello", "Maybe later"], "supportive");
      else if (choice === "Show me more") reply("Here are a few little worlds. Pick whichever catches your eye!", ["Make a snack", "Practice a hello", "Make a color picture"], "curious");
      else if (choice === "Maybe later") reply("That’s okay. We can explore whenever you feel like it.", ["Explore something", "Try a new skill", "Just talk"], "supportive");
      else if (choice.startsWith("I like ")) reply("That sounds lovely. Want to make or discover something today?", ["Make a color picture", "Spot something growing", "Maybe later"], "happy");
      else if (choice === "Let’s go!") {
        reply("I’ll meet you there. You’re in charge of your adventure!", ["Explore something", "Try a new skill", "Just talk"], "excited");
        setBurst((b) => b + 1);
        window.setTimeout(() => router.push(selectedAdventureId ? `/child/adventures?start=${selectedAdventureId}` : "/child/adventures"), 1400);
      } else {
        const adventure = demoAdventures.find((item) => item.title === choice);
        if (adventure) {
          setSelectedAdventureId(adventure.id);
          reply(`Let’s go try “${adventure.title}”! You get to choose how it goes.`, ["Let’s go!", "Maybe later"], "happy");
        }
      }
    }, 380);
  }

  function hello() {
    setState("greeting");
    voice.say(message);
  }

  return <section aria-label="Talk with Ami" className="grid gap-4 lg:grid-cols-[1fr_1.05fr] lg:gap-5">
    <div className="studio grain relative min-h-[320px] overflow-hidden rounded-[36px] sm:min-h-[400px]">
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[8%] select-none text-center font-display text-[120px] font-bold leading-none text-white/[.12] sm:text-[170px]">{childName.toLowerCase()}</span>
      {state === "listening" || listeningDemo ? <span aria-hidden="true" className="pulse-ring absolute bottom-[10%] left-1/2 size-56 -translate-x-1/2 rounded-full text-white/50" /> : null}
      <div className="absolute inset-0">
        <AmiMascot size="large" className="!h-full !w-full" state={listeningDemo ? "listening" : state} talking={voice.talking} utterance={voice.utterance} interactive onTap={hello} shadowColor="#1d625f" headroom={.3} />
      </div>
      <Celebration burst={burst} />
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">{listeningDemo ? "I’m listening (demo)" : "Tap Ami to say hi"}</span>
        {voice.supported && <VoiceToggle enabled={voice.enabled} onToggle={voice.toggle} tone="light" />}
      </div>
    </div>

    <div className="flex flex-col justify-center rounded-[36px] bg-white p-6 shadow-[var(--kids-shadow)] sm:p-8">
      <AnimatePresence mode="wait">
        <motion.p key={message} aria-live="polite" className="font-display text-[26px] font-semibold leading-tight text-[var(--ink)] sm:text-[32px]"
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .28 }}>
          {state === "thinking" ? <span className="inline-flex gap-1.5 py-3" aria-label="Ami is thinking">{[0, 1, 2].map((i) => <motion.span key={i} className="size-3 rounded-full bg-[var(--studio)]" animate={{ y: [0, -6, 0] }} transition={{ duration: .6, repeat: Infinity, delay: i * .12 }} />)}</span> : message}
        </motion.p>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap gap-2.5" aria-label="Choose a reply">
        <AnimatePresence mode="popLayout">
          {choices.map((choice, i) => <motion.button layout key={choice} onClick={() => respond(choice)}
            initial={{ opacity: 0, scale: .8, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .8 }}
            transition={{ type: "spring", stiffness: 420, damping: 24, delay: .05 + i * .06 }}
            className={`chip-3d min-h-12 rounded-2xl border-2 px-4 text-[15px] font-extrabold ${choice === "Let’s go!" ? "border-transparent bg-[var(--glow)] text-[var(--ink)]" : "border-[#d6e8df] bg-white text-[#2f5f57] hover:border-[var(--studio)]"}`}>
            {choice}
          </motion.button>)}
        </AnimatePresence>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--line)] pt-5">
        <button onClick={hello} className="btn-3d btn-white inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg>
          Say it again
        </button>
        <button onClick={() => setListeningDemo((on) => !on)} aria-pressed={listeningDemo} className={`btn-3d inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm ${listeningDemo ? "btn-teal" : "btn-glow"}`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          {listeningDemo ? "Stop listening demo" : "Try listening demo"}
        </button>
        <Link href="/child/adventures" className="ml-auto text-sm font-extrabold text-[var(--teal)] hover:underline">See all adventures</Link>
      </div>
      <p className="mt-3 text-xs font-semibold text-[#789188]">Ami speaks with your device’s voice. Replies are friendly samples, not live AI, and no microphone is used.</p>
    </div>
  </section>;
}
