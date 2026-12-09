"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { VoiceToggle } from "@/components/ami/voice-toggle";
import { Celebration } from "@/components/ami/celebration";
import type { AmiAction } from "@/components/ami/actions";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";
import { Glyph } from "@/components/stickers/sticker";

const ICONS: Record<AmiAction, string> = { wave: "👋", clap: "👏", cheer: "🙌", point: "👉", think: "💭", nod: "✅", shake: "🔄", dance: "💃", twirl: "🌀", sleepy: "🥱" };
const ORDER: AmiAction[] = ["clap", "point", "think", "nod", "shake", "cheer", "dance", "twirl", "sleepy"]; // wave is a tap on Ami

/** Landing showcase: tap a gesture, Ami performs it and says why it is used in lessons. */
export function AmiMoves() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const voice = useAmiVoice();
  const [current, setCurrent] = useState<AmiAction>("clap");
  const [burst, setBurst] = useState(0);
  const k = (a: AmiAction, suffix = "") => `moves.${a}${suffix}` as MessageKey;

  function run(a: AmiAction) {
    setCurrent(a);
    voice.play(a);
    voice.say(t(k(a, ".say")));
    if (a === "cheer" || a === "twirl") setBurst((b) => b + 1);
  }

  return <section id="ami-moves" className="mx-auto max-w-6xl px-5 py-20 md:px-8 md:py-28">
    <div className="grid items-center gap-8 lg:grid-cols-[.9fr_1.1fr]">
      <div className="studio grain relative aspect-square overflow-hidden rounded-[40px]">
        <motion.p key={current} aria-live="polite" className="absolute left-5 right-5 top-5 z-10 rounded-[20px] rounded-bl-md bg-white px-4 py-3 font-display text-lg leading-snug text-[var(--ink)] shadow-[0_12px_28px_-14px_rgba(10,50,50,.5)] sm:right-auto sm:max-w-[80%]"
          initial={reduce ? false : { opacity: 0, y: 8, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>
          {t(k(current, ".say"))}
        </motion.p>
        <div className="absolute inset-x-0 bottom-0 top-[10%]">
          <AmiMascot size="large" className="!h-full !w-full" cue={voice.cue} talking={voice.talking} utterance={voice.utterance} interactive onTap={() => run("wave")} shadowColor="#1d625f" headroom={.7} assetAlt={t("ami.label")} />
        </div>
        <Celebration burst={burst} />
        {voice.supported && <div className="absolute bottom-4 right-4"><VoiceToggle enabled={voice.enabled} onToggle={voice.toggle} tone="light" /></div>}
      </div>

      <div>
        <h2 className="text-4xl md:text-5xl">{t("moves.title")}</h2>
        <p className="mt-4 max-w-lg text-lg leading-8 text-[var(--ink-soft)]">{t("moves.lead")}</p>
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ORDER.map((a, i) => <motion.li key={a} initial={reduce ? false : { opacity: 0, y: 14 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .4 }} transition={{ delay: i * .04, duration: .35, ease: [.23, 1, .32, 1] }}>
            <button onClick={() => run(a)} aria-pressed={current === a}
              className={`chip-3d flex h-full w-full flex-col items-start gap-1 rounded-[22px] border-2 p-3.5 text-left ${current === a ? "border-[var(--studio)] bg-[var(--mint-wash)]" : "border-[var(--line)] bg-white"}`}>
              <Glyph e={ICONS[a]} size={34} />
              <span className="font-display text-lg leading-tight">{t(k(a))}</span>
              <span className="text-[13px] font-semibold leading-snug text-[var(--ink-soft)]">{t(k(a, ".when"))}</span>
            </button>
          </motion.li>)}
        </ul>
      </div>
    </div>
  </section>;
}

/** Compact row of gesture buttons for kid screens ("Ask Ami to…"). */
export function AmiMovesRow({ onPlay, actions = ["clap", "dance", "twirl", "think", "nod", "cheer"] }: { onPlay: (a: AmiAction) => void; actions?: AmiAction[] }) {
  const { t } = useI18n();
  return <div className="flex flex-wrap items-center gap-2">
    <span className="text-sm font-extrabold text-[var(--ink-soft)]">{t("comp.moves")}</span>
    {actions.map((a) => <button key={a} onClick={() => onPlay(a)} className="chip-3d inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-[var(--line)] bg-white px-3 text-sm font-extrabold">
      <Glyph e={ICONS[a]} size={22} />{t(`moves.${a}` as MessageKey)}
    </button>)}
  </div>;
}
