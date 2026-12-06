"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AmiMascot, type AmiState } from "@/components/kids/ami-mascot";
import { demoAdventures } from "@/lib/demo/adventures";

type Props = { childName: string };

export function AmiCompanion({ childName }: Props) {
  const [state, setState] = useState<AmiState>("greeting");
  const [message, setMessage] = useState(`Hey, ${childName}! What would you like to explore today?`);
  const [choices, setChoices] = useState(["Explore something", "Try a new skill", "Just talk"]);
  const [voiceDemo, setVoiceDemo] = useState(false);
  const [selectedAdventureId, setSelectedAdventureId] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    if (state === "greeting") {
      const timer = window.setTimeout(() => setState("idle"), 1500);
      return () => window.clearTimeout(timer);
    }
    if (state !== "speaking" && state !== "thinking" && state !== "happy" && state !== "excited") return;
    const timer = window.setTimeout(() => setState("idle"), state === "thinking" ? 700 : 1500);
    return () => window.clearTimeout(timer);
  }, [state]);

  function respond(choice: string) {
    setState("thinking");
    const speakAs = (next: AmiState) => {
      setState(next);
      window.setTimeout(() => setState("speaking"), 180);
    };
    window.setTimeout(() => {
      if (choice === "Explore something") {
        setMessage("Ooh, look what we could find! Which one sounds fun?");
        setChoices(["Spot something growing", "Make a color picture", "Show me more"]);
        speakAs("curious");
      } else if (choice === "Try a new skill") {
        setMessage("Let’s try a little everyday adventure. You can go at your own pace.");
        setChoices(["Make a snack", "Practice a hello", "Maybe later"]);
        speakAs("supportive");
      } else if (choice === "Just talk") {
        setMessage("I’m here with you. Want to tell me about something or ask for a little help?");
        setChoices(["I like making things", "This feels tricky", "Maybe later"]);
        speakAs("listening");
      } else if (choice === "This feels tricky") {
        setMessage("That’s okay. We can make it smaller, do it together, or stop for now. You choose.");
        setChoices(["Make it smaller", "Maybe later", "Just talk"]);
        speakAs("supportive");
      } else if (choice === "Make it smaller") {
        setMessage("Let’s try one tiny step, and you can change your mind whenever you want.");
        setChoices(["Make a snack", "Practice a hello", "Maybe later"]);
        speakAs("supportive");
      } else if (choice === "Show me more") {
        setMessage("Here are a few little worlds. Pick whichever catches your eye!");
        setChoices(["Make a snack", "Practice a hello", "Make a color picture"]);
        speakAs("curious");
      } else if (choice === "Maybe later") {
        setMessage("That’s okay. We can explore whenever you feel like it.");
        setChoices(["Explore something", "Try a new skill", "Just talk"]);
        speakAs("supportive");
      } else if (choice.startsWith("I like ")) {
        setMessage("That sounds lovely. Want to make or discover something today?");
        setChoices(["Make a color picture", "Spot something growing", "Maybe later"]);
        speakAs("happy");
      } else {
        const adventure = demoAdventures.find((item) => item.title === choice);
        if (adventure) {
          setSelectedAdventureId(adventure.id);
          setMessage(`Let’s go try “${adventure.title}”! You get to choose how it goes.`);
          setChoices(["Let’s go!", "Maybe later"]);
          speakAs("excited");
        } else if (choice === "Let’s go!") {
          setMessage("I’ll meet you there. You’re in charge of your adventure!");
          setChoices(["Explore something", "Try a new skill", "Just talk"]);
          setState("happy");
          window.setTimeout(() => router.push(selectedAdventureId ? `/child/adventures?start=${selectedAdventureId}` : "/child/adventures"), 420);
          return;
        }
      }
    }, 320);
  }

  function toggleVoiceDemo() {
    if (voiceDemo) {
      setVoiceDemo(false);
      setState("speaking");
      setMessage("Thanks for trying voice with me! Voice is a demo for now.");
      return;
    }
    setVoiceDemo(true);
    setState("listening");
    setMessage("Listening demo is on. Voice is not connected yet.");
  }

  return <section aria-label="Talk with Ami" className="ami-companion relative grid items-center gap-3 overflow-hidden rounded-[36px] border border-[#c9e6d8] bg-[#dff3e9] px-5 pb-5 pt-2 sm:px-8 sm:pb-8 lg:min-h-[430px] lg:grid-cols-[.94fr_1.06fr] lg:gap-2 lg:px-10">
    <span aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 size-48 rounded-full bg-[#c7e9d8] sm:size-64" />
    <div className={`ami-stage ami-stage-${state} relative mx-auto flex min-h-[240px] w-full max-w-[400px] items-end justify-center pt-5 sm:min-h-[310px] lg:row-span-2 lg:min-h-[380px]`}>
      <span aria-hidden="true" className="ami-stage-orbit absolute bottom-[8%] left-1/2 size-52 -translate-x-1/2 rounded-full bg-[#c2e6d5] sm:size-64 lg:size-[310px]" />
      <span aria-hidden="true" className="absolute left-[16%] top-[28%] text-3xl text-[#e9b747]">✦</span>
      <span aria-hidden="true" className="absolute right-[12%] top-[42%] text-2xl text-[#ef8b72]">✧</span>
      <AmiMascot size="large" className="relative z-10 w-56 sm:w-72 lg:w-[400px]" state={state} mood="curious" />
      {state === "listening" && <span className="absolute bottom-[12%] left-1/2 z-20 -translate-x-1/2 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[#267b70] shadow-sm">I’m listening</span>}
    </div>
    <div className="relative z-10 flex flex-col justify-center lg:py-8">
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-white/80 bg-white/75 px-4 py-2 text-xs font-extrabold tracking-[.12em] text-[#52786d]"><span className="size-2 rounded-full bg-[#f5c85d]" /> YOUR SPACE WITH AMI</span>
      <div className="ami-speech-bubble relative mt-4 rounded-[26px] border border-white/80 bg-white/90 px-5 py-4 shadow-[0_10px_25px_rgba(34,69,59,.08)]"><span aria-hidden="true" className="absolute -left-2 top-7 size-4 rotate-45 border-b border-l border-white/80 bg-white/90 lg:-left-2 lg:top-8" /><p aria-live="polite" className="relative min-h-[52px] text-2xl font-bold leading-snug tracking-[-.03em] text-[#183b3a] sm:text-[30px]">{message}</p></div>
      <div className="mt-4 flex flex-wrap gap-2.5" aria-label="Choose a reply">
        {choices.map((choice) => <button key={choice} onClick={() => respond(choice)} className="kids-press min-h-11 rounded-full border border-[#bcded0] bg-white px-4 text-sm font-bold text-[#34665c] shadow-[0_3px_9px_rgba(35,95,77,.07)] hover:-translate-y-0.5 hover:border-[#7ebdac]">{choice}</button>)}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button onClick={toggleVoiceDemo} aria-pressed={voiceDemo} className={`kids-press inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-extrabold ${voiceDemo ? "bg-[#167f78] text-white" : "bg-[#f6d66d] text-[#604d21]"}`}><span aria-hidden="true">{voiceDemo ? "◉" : "🎙"}</span>{voiceDemo ? "Listening demo · stop" : "Try voice demo"}</button>
        <span className="text-xs font-medium text-[#638077]">No microphone permission is requested.</span>
      </div>
      <p className="mt-3 text-[11px] font-semibold text-[#789188]">Ami’s replies are a small demo, not live AI or speech recognition.</p>
    </div>
    <Link href="/child/adventures" className="relative z-10 mt-1 inline-flex min-h-12 w-fit items-center gap-2 rounded-full bg-[#167f78] px-5 text-sm font-extrabold text-white shadow-[0_7px_16px_rgba(22,127,120,.2)] transition hover:bg-[#116a64] lg:col-start-2">See all adventures <span aria-hidden="true">→</span></Link>
  </section>;
}
