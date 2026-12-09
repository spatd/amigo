"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AmiMascot, type AmiState } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { VoiceToggle } from "@/components/ami/voice-toggle";
import { Celebration } from "@/components/ami/celebration";
import { AmiMovesRow } from "@/components/ami/ami-moves";
import type { AmiAction } from "@/components/ami/actions";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

type Choice = "ch.explore" | "ch.skill" | "ch.talk" | "ch.tricky" | "ch.smaller" | "ch.more" | "ch.later" | "ch.like" | "ch.go" | "a.snack" | "a.hello" | "a.colors" | "a.nature";
type Step = { reply: MessageKey; next: Choice[]; mood: AmiState; move?: AmiAction };

const START: Choice[] = ["ch.explore", "ch.skill", "ch.talk"];
const STEPS: Partial<Record<Choice, Step>> = {
  "ch.explore": { reply: "r.explore", next: ["a.nature", "a.colors", "ch.more"], mood: "curious", move: "point" },
  "ch.skill": { reply: "r.skill", next: ["a.snack", "a.hello", "ch.later"], mood: "supportive", move: "nod" },
  "ch.talk": { reply: "r.talk", next: ["ch.like", "ch.tricky", "ch.later"], mood: "listening" },
  "ch.tricky": { reply: "r.tricky", next: ["ch.smaller", "ch.later", "ch.talk"], mood: "supportive", move: "think" },
  "ch.smaller": { reply: "r.smaller", next: ["a.snack", "a.hello", "ch.later"], mood: "supportive", move: "nod" },
  "ch.more": { reply: "r.more", next: ["a.snack", "a.hello", "a.colors"], mood: "curious", move: "point" },
  "ch.later": { reply: "r.later", next: START, mood: "supportive", move: "nod" },
  "ch.like": { reply: "r.like", next: ["a.colors", "a.nature", "ch.later"], mood: "happy", move: "clap" },
};
// Each little idea opens a real stop on the Adventure Path.
const ADVENTURE_STOP: Record<string, string> = { "a.snack": "wash-hands", "a.hello": "brush-teeth", "a.colors": "tidy-room", "a.nature": "water-plant" };

export function AmiCompanion({ childName }: { childName: string }) {
  const { t, locale } = useI18n();
  const [state, setState] = useState<AmiState>("greeting");
  const [message, setMessage] = useState<{ key: MessageKey; vars?: Record<string, string> }>({ key: "comp.greet", vars: { name: childName } });
  const [choices, setChoices] = useState<Choice[]>(START);
  const [listeningDemo, setListeningDemo] = useState(false);
  const [stop, setStop] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const voice = useAmiVoice();
  const router = useRouter();
  const text = t(message.key, message.vars);

  useEffect(() => {
    if (state === "greeting") {
      const timer = window.setTimeout(() => setState("idle"), 3000);
      return () => window.clearTimeout(timer);
    }
    if (state !== "speaking" && state !== "thinking" && state !== "happy" && state !== "excited") return;
    const timer = window.setTimeout(() => setState("idle"), state === "thinking" ? 700 : 1800);
    return () => window.clearTimeout(timer);
  }, [state]);

  function reply(key: MessageKey, next: Choice[], mood: AmiState, move?: AmiAction, vars?: Record<string, string>) {
    setMessage({ key, vars });
    setChoices(next);
    setState(mood);
    if (move) voice.play(move);
    voice.say(t(key, vars));
  }

  function respond(choice: Choice) {
    setListeningDemo(false);
    setState("thinking");
    window.setTimeout(() => {
      const step = STEPS[choice];
      if (step) return reply(step.reply, step.next, step.mood, step.move);
      if (choice === "ch.go") {
        reply("r.go", START, "excited", "cheer");
        setBurst((b) => b + 1);
        window.setTimeout(() => router.push(stop ? `/child/adventures?start=${stop}` : "/child/adventures"), 1600);
        return;
      }
      setStop(ADVENTURE_STOP[choice] ?? null);
      reply("r.adventure", ["ch.go", "ch.later"], "happy", "clap", { title: t(choice) });
    }, 380);
  }

  function hello() { setState("greeting"); voice.say(text); }
  function move(a: AmiAction) { voice.play(a); voice.say(t(`moves.${a}.say`)); if (a === "cheer" || a === "twirl") setBurst((b) => b + 1); }

  return <section aria-label={t("ami.hi")} className="grid gap-4 lg:grid-cols-[1fr_1.05fr] lg:gap-5">
    <div className="studio grain relative min-h-[340px] overflow-hidden rounded-[36px] sm:min-h-[420px]">
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[8%] select-none text-center font-display text-[120px] font-bold leading-none text-white/[.12] sm:text-[170px]">{childName.toLowerCase()}</span>
      {state === "listening" || listeningDemo ? <span aria-hidden="true" className="pulse-ring absolute bottom-[10%] left-1/2 size-56 -translate-x-1/2 rounded-full text-white/50" /> : null}
      <div className="absolute inset-0">
        <AmiMascot size="large" className="!h-full !w-full" state={listeningDemo ? "listening" : state} cue={voice.cue} talking={voice.talking} utterance={voice.utterance} interactive onTap={hello} shadowColor="#1d625f" headroom={.6} assetAlt={t("ami.label")} />
      </div>
      <Celebration burst={burst} />
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
        <span className="rounded-full bg-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">{listeningDemo ? t("comp.listening") : t("comp.tap")}</span>
        {voice.supported && <VoiceToggle enabled={voice.enabled} onToggle={voice.toggle} tone="light" />}
      </div>
    </div>

    <div className="flex flex-col justify-center rounded-[36px] bg-white p-6 shadow-[var(--kids-shadow)] sm:p-8">
      <AnimatePresence mode="wait">
        <motion.p key={state === "thinking" ? "thinking" : `${locale}-${text}`} aria-live="polite" className="font-display text-[26px] font-semibold leading-tight text-[var(--ink)] sm:text-[32px]"
          initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .26, ease: [.23, 1, .32, 1] }}>
          {state === "thinking" ? <span className="inline-flex gap-1.5 py-3" aria-label={t("comp.thinking")}>{[0, 1, 2].map((i) => <motion.span key={i} className="size-3 rounded-full bg-[var(--studio)]" animate={{ y: [0, -6, 0] }} transition={{ duration: .6, repeat: Infinity, delay: i * .12 }} />)}</span> : text}
        </motion.p>
      </AnimatePresence>

      <div className="mt-6 flex flex-wrap gap-2.5">
        <AnimatePresence mode="popLayout">
          {choices.map((choice, i) => <motion.button layout key={choice} onClick={() => respond(choice)}
            initial={{ opacity: 0, scale: .9, y: 8 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .9 }}
            transition={{ type: "spring", stiffness: 420, damping: 24, delay: .05 + i * .06 }}
            className={`chip-3d min-h-12 rounded-2xl border-2 px-4 text-[15px] font-extrabold ${choice === "ch.go" ? "border-transparent bg-[var(--glow)] text-[var(--ink)]" : "border-[#d6e8df] bg-white text-[#2f5f57] hover:border-[var(--studio)]"}`}>
            {t(choice)}
          </motion.button>)}
        </AnimatePresence>
      </div>

      <div className="mt-6 border-t border-[var(--line)] pt-5"><AmiMovesRow onPlay={move} /></div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button onClick={hello} className="btn-3d btn-white inline-flex min-h-11 items-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg>
          {t("comp.again")}
        </button>
        <button onClick={() => { setListeningDemo((on) => !on); voice.play("nod"); }} aria-pressed={listeningDemo} className={`btn-3d inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm ${listeningDemo ? "btn-teal" : "btn-glow"}`}>
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21" /></svg>
          {listeningDemo ? t("comp.listenOff") : t("comp.listenOn")}
        </button>
        <Link href="/child/adventures" className="ml-auto text-sm font-extrabold text-[var(--teal)] hover:underline">{t("comp.all")}</Link>
      </div>
      <p className="mt-3 text-xs font-semibold text-[#789188]">{t("comp.note")}</p>
    </div>
  </section>;
}
