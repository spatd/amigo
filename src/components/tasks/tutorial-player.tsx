"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { Prop, Task } from "@/lib/tasks/catalog";
import { LESSON_AUDIO, LESSON_VIDEOS } from "@/lib/tasks/media";
import { LESSON_FILMS, type FilmTiming } from "@/lib/tasks/films";
import { Sticker } from "@/components/stickers/sticker";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const BG: Record<string, string> = {
  mint: "radial-gradient(120% 90% at 50% 80%, #e6f8ee 0%, #c7ecd9 60%, #a8dcc2 100%)",
  peach: "radial-gradient(120% 90% at 50% 80%, #fff4df 0%, #ffe2bc 60%, #f8cf98 100%)",
  lavender: "radial-gradient(120% 90% at 50% 80%, #f4f0ff 0%, #e2d9f8 60%, #cbbdf0 100%)",
  blue: "radial-gradient(120% 90% at 50% 80%, #e8f7f6 0%, #c9ebe9 60%, #a6dad6 100%)",
};

/** Fallback scene prop (used only when a lesson has no video yet). */
function SceneProp({ p, still }: { p: Prop; still: boolean }) {
  const size = p.size ?? 18;
  const base = { left: `${p.x}%`, top: `${p.y}%`, fontSize: `${size}cqh` } as const;
  const d = p.delay ?? 0;
  const loop = { repeat: Infinity, delay: d } as const;
  const glyph = <span className="block drop-shadow-[0_6px_6px_rgba(30,60,55,.18)]">{p.e}</span>;
  const wrap = (child: React.ReactNode) => <span className="absolute -translate-x-1/2 -translate-y-1/2 select-none leading-none" style={base}>{child}</span>;
  if (still) return wrap(glyph);
  const anim: Record<string, object> = {
    pop: { initial: { scale: .4, opacity: 0 }, animate: { scale: 1, opacity: 1 }, transition: { type: "spring", stiffness: 380, damping: 14, delay: d } },
    bob: { animate: { y: ["0em", "-.12em", "0em"] }, transition: { duration: 1.6, ease: "easeInOut", ...loop } },
    scrub: { animate: { x: ["-.12em", ".12em"], rotate: [-8, 8] }, transition: { duration: .32, repeatType: "mirror", ease: "easeInOut", ...loop } },
    circle: { animate: { x: ["0em", ".1em", "0em", "-.1em", "0em"], y: ["-.1em", "0em", ".1em", "0em", "-.1em"] }, transition: { duration: .9, ease: "linear", ...loop } },
    pulse: { animate: { scale: [1, 1.12, 1] }, transition: { duration: 1.2, ease: "easeInOut", ...loop } },
    tilt: { animate: { rotate: [0, -28, 0] }, transition: { duration: 1.8, ease: "easeInOut", ...loop } },
  };
  return wrap(<motion.span className="block" {...(anim[p.anim ?? "pop"] ?? anim.pop)}>{glyph}</motion.span>);
}

function Timer({ seconds, running, stepKey }: { seconds: number; running: boolean; stepKey: number }) {
  const { t } = useI18n();
  const [left, setLeft] = useState(seconds);
  useEffect(() => { setLeft(seconds); }, [seconds, stepKey]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running, stepKey]);
  const r = 26, len = 2 * Math.PI * r;
  return <div className="absolute right-[4%] top-[10%] z-10 grid size-[22cqh] place-items-center">
    <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90"><circle cx="32" cy="32" r={r} fill="rgba(255,255,255,.9)" stroke="rgba(20,60,62,.12)" strokeWidth="6" /><circle cx="32" cy="32" r={r} fill="none" stroke="var(--studio)" strokeWidth="6" strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - left / seconds)} style={{ transition: "stroke-dashoffset 1s linear" }} /></svg>
    <span className="relative text-center font-display leading-none text-[var(--ink)]"><span className="block text-[8cqh] tabular-nums">{left}</span><span className="block text-[3.4cqh] font-bold">{t("player.sec")}</span></span>
  </div>;
}

type Props = {
  task: Task;
  color: string;
  /** Speak a caption with the browser voice (used when no recording exists for this language). */
  onStepSpeak?: (text: string) => void;
  /** Recorded narration started/stopped: lets Ami move the mouth along. */
  onNarrating?: (on: boolean) => void;
  onFinished?: () => void;
};

/**
 * How-to lesson player: an animated video of Ami doing the task, step captions
 * with a child's voice reading them, a segmented progress bar and an on-screen
 * timer for timed steps.
 */
function StepPlayer({ task, color, onStepSpeak, onNarrating, onFinished }: Props) {
  const { t, locale } = useI18n();
  const reduce = useReducedMotion() ?? false;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [ended, setEnded] = useState(false);
  const [stepMs, setStepMs] = useState(5200);
  const total = task.scenes.length;
  const scene = task.scenes[step];
  const minMs = scene.timer ? (scene.timer + 1.5) * 1000 : 0;
  const caption = t(`task.${task.id}.${step + 1}` as MessageKey);
  const hasVideo = LESSON_VIDEOS.has(task.id);
  const recorded = LESSON_AUDIO[locale]?.has(task.id) ?? false;
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const cb = useRef({ onStepSpeak, onNarrating, onFinished });
  cb.current = { onStepSpeak, onNarrating, onFinished };

  // advance to the next step (or finish)
  const advance = useRef(() => {});
  advance.current = () => {
    if (step < total - 1) setStep((s) => s + 1);
    else { setPlaying(false); setEnded(true); cb.current.onFinished?.(); }
  };

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (playing && !reduce) v.play().catch(() => {}); else v.pause();
  }, [playing, reduce, hasVideo]);

  useEffect(() => {
    if (!playing) return;
    let timer = 0;
    const started = performance.now();
    const after = (ms: number) => { timer = window.setTimeout(() => advance.current(), ms); };
    const audio = audioRef.current;
    if (recorded && audio) {
      audio.src = `/lessons/audio/${locale}/${task.id}-${step + 1}.mp3`;
      const onMeta = () => setStepMs(Math.max(minMs, audio.duration * 1000 + 900));
      const onPlay = () => cb.current.onNarrating?.(true);
      const onEnd = () => { cb.current.onNarrating?.(false); after(Math.max(900, minMs - (performance.now() - started))); };
      const onErr = () => { cb.current.onNarrating?.(false); setStepMs(Math.max(minMs, 5200)); after(Math.max(minMs, 5200)); };
      audio.addEventListener("loadedmetadata", onMeta);
      audio.addEventListener("play", onPlay);
      audio.addEventListener("ended", onEnd);
      audio.addEventListener("error", onErr);
      audio.play().catch(onErr);
      return () => {
        window.clearTimeout(timer);
        audio.pause();
        cb.current.onNarrating?.(false);
        audio.removeEventListener("loadedmetadata", onMeta); audio.removeEventListener("play", onPlay); audio.removeEventListener("ended", onEnd); audio.removeEventListener("error", onErr);
      };
    }
    const ms = Math.max(minMs, 5200);
    setStepMs(ms);
    cb.current.onStepSpeak?.(caption);
    after(ms);
    return () => window.clearTimeout(timer);
  }, [step, playing, recorded, locale, task.id, minMs]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = (n: number) => { setStep(Math.max(0, Math.min(total - 1, n))); setEnded(false); setPlaying(true); };
  const replay = () => { setStep(0); setEnded(false); setPlaying(true); };

  return <figure className="overflow-hidden rounded-[26px] bg-white shadow-[0_14px_30px_-18px_rgba(20,60,62,.4)]" aria-label={t("player.label")}>
    <div className="relative aspect-video w-full overflow-hidden [container-type:size]" style={{ background: BG[color] ?? BG.mint }}>
      {hasVideo ? <>
        <video ref={videoRef} src={`/lessons/${task.id}.mp4`} poster={`/lessons/${task.id}.webp`} muted loop playsInline preload="auto" autoPlay={!reduce} className="absolute inset-0 size-full object-cover" aria-hidden="true" />
        {/* soft vignette so captions and badges stay readable */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,50,52,.28),transparent_22%,transparent_70%,rgba(20,50,52,.35))]" />
      </> : <AnimatePresence mode="wait">
        <motion.div key={step} className="absolute inset-0" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .97 }} transition={{ duration: .35, ease: [.23, 1, .32, 1] }}>
          <span className="absolute inset-x-[10%] bottom-[6%] h-[14%] rounded-[50%] bg-white/35 blur-md" />
          {scene.props.map((p, i) => <SceneProp key={i} p={p} still={reduce || !playing} />)}
        </motion.div>
      </AnimatePresence>}

      {/* story segments */}
      <div className="absolute inset-x-3 top-3 z-10 flex gap-1.5">{task.scenes.map((_, i) => <span key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/50">
        {i < step || (ended && i === step) ? <span className="block h-full w-full bg-white" /> : i === step ? <motion.span key={`${step}-${playing}-${stepMs}`} className="block h-full bg-white" initial={{ width: "0%" }} animate={{ width: playing ? "100%" : "0%" }} transition={{ duration: playing ? stepMs / 1000 : 0, ease: "linear" }} /> : null}
      </span>)}</div>
      <span className="absolute left-3 top-6 z-10 inline-flex items-center gap-1.5 rounded-full bg-white/90 py-1 pl-1 pr-3 text-xs font-extrabold text-[var(--ink)] shadow-sm"><Sticker id={task.id} size={22} />{t("player.step", { n: step + 1, total })}</span>
      {scene.timer ? <Timer seconds={scene.timer} running={playing} stepKey={step} /> : null}

      {/* caption bubble over the video */}
      {hasVideo && <AnimatePresence mode="wait"><motion.p key={`${step}-${caption}`} aria-hidden="true" className="absolute inset-x-[6%] bottom-[6%] z-10 mx-auto w-fit max-w-[88%] rounded-[18px] bg-white/92 px-4 py-2 text-center font-display text-[5.2cqh] leading-snug text-[var(--ink)] shadow-[0_8px_20px_-10px_rgba(20,60,62,.5)]" initial={{ opacity: 0, y: 12, scale: .96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>{caption}</motion.p></AnimatePresence>}

      {ended && <motion.button onClick={replay} initial={{ opacity: 0, scale: .9 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 z-20 grid place-items-center bg-[#143c3e]/25 backdrop-blur-[2px]"><span className="btn-3d btn-white rounded-full px-5 py-3 font-extrabold">↻ {t("player.replay")}</span></motion.button>}
      <audio ref={audioRef} preload="auto" className="hidden" />
    </div>
    <figcaption className="flex items-center gap-3 p-4">
      <button onClick={() => go(step - 1)} disabled={step === 0} aria-label={t("player.prev")} className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--mint-wash)] text-lg font-black disabled:opacity-40 active:scale-95">‹</button>
      {hasVideo ? <>
        <span className="sr-only" aria-live="polite">{caption}</span>
        <AnimatePresence mode="wait"><motion.p key={step} aria-hidden="true" className="min-h-[3em] flex-1 text-sm leading-snug text-[var(--ink-soft)]" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .22 }}>
          {step < total - 1 ? <><span className="font-extrabold text-[var(--teal)]">{t("player.upNext")}</span> {t(`task.${task.id}.${step + 2}` as MessageKey)}</> : <span className="font-extrabold text-[var(--teal)]">{t("player.lastStep")}</span>}
        </motion.p></AnimatePresence>
      </> : <AnimatePresence mode="wait"><motion.p key={`${step}-${caption}`} aria-live="polite" className="min-h-[3em] flex-1 font-display text-lg leading-snug text-[var(--ink)] sm:text-xl" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .22 }}>{caption}</motion.p></AnimatePresence>}
      <button onClick={() => { if (ended) replay(); else setPlaying((p) => !p); }} aria-label={playing ? t("player.pause") : t("player.play")} className="btn-3d btn-teal grid size-12 shrink-0 place-items-center rounded-full text-lg">{playing ? "❚❚" : "▶"}</button>
      <button onClick={() => go(step + 1)} disabled={step === total - 1} aria-label={t("player.next")} className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--mint-wash)] text-lg font-black disabled:opacity-40 active:scale-95">›</button>
    </figcaption>
  </figure>;
}

/**
 * How-to lesson: the full animated film (Ami's clip, animated step cards, the
 * child voice) when one is rendered for this language, otherwise the step player.
 */
export function TutorialPlayer(props: Props) {
  const { locale } = useI18n();
  const film = LESSON_FILMS[locale]?.[props.task.id];
  return film ? <LessonFilm {...props} film={film} src={`/lessons/films/${locale}/${props.task.id}.mp4`} /> : <StepPlayer {...props} />;
}

function LessonFilm({ task, film, src, onNarrating, onFinished }: Props & { film: FilmTiming; src: string }) {
  const { t } = useI18n();
  const ref = useRef<HTMLVideoElement>(null);
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const talking = useRef(false);
  const cb = useRef({ onNarrating, onFinished });
  cb.current = { onNarrating, onFinished };
  const total = film.steps.length;
  const step = Math.max(0, film.steps.reduce((acc, s, i) => (now >= s - .05 ? i : acc), -1));

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.play().catch(() => setPlaying(false));
    return () => { if (talking.current) cb.current.onNarrating?.(false); };
  }, [src]);

  function onTime() {
    const v = ref.current; if (!v) return;
    const tNow = v.currentTime;
    setNow(tNow);
    // Ami's mouth moves while the narration in the film is speaking
    const speaking = !v.paused && film.voice.some(([a, b]) => tNow >= a && tNow <= b);
    if (speaking !== talking.current) { talking.current = speaking; cb.current.onNarrating?.(speaking); }
  }
  const seek = (i: number) => { const v = ref.current; if (!v) return; v.currentTime = film.steps[Math.max(0, Math.min(total - 1, i))] + .01; void v.play(); };

  return <figure className="overflow-hidden rounded-[26px] bg-white shadow-[0_14px_30px_-18px_rgba(20,60,62,.4)]" aria-label={t("player.label")}>
    <div className="relative aspect-video w-full bg-[#cfeee0]">
      <video ref={ref} src={src} poster={`/lessons/${task.id}.webp`} playsInline preload="auto" className="absolute inset-0 size-full object-cover"
        onTimeUpdate={onTime} onPlay={() => setPlaying(true)} onPause={() => { setPlaying(false); onTime(); }} onEnded={() => { setPlaying(false); cb.current.onFinished?.(); }}
        onClick={() => { const v = ref.current; if (v) { if (v.paused) void v.play(); else v.pause(); } }} />
      {!playing && <button onClick={() => void ref.current?.play()} aria-label={t("player.play")} className="absolute inset-0 grid place-items-center bg-[#143c3e]/20"><span className="btn-3d btn-white grid size-20 place-items-center rounded-full text-3xl">▶</span></button>}
    </div>
    <figcaption className="flex items-center gap-2 p-3 sm:gap-3 sm:p-4">
      <button onClick={() => seek(step - 1)} disabled={step === 0} aria-label={t("player.prev")} className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--mint-wash)] text-lg font-black disabled:opacity-40 active:scale-95">‹</button>
      <div className="flex min-w-0 flex-1 gap-1.5" role="group" aria-label={t("player.label")}>
        {film.steps.map((s, i) => {
          const end = film.ends[i];
          const pct = Math.max(0, Math.min(1, (now - s) / (end - s)));
          return <button key={i} onClick={() => seek(i)} aria-label={t("player.step", { n: i + 1, total })} aria-current={i === step ? "step" : undefined}
            className="group relative h-11 min-w-0 flex-1 overflow-hidden rounded-[14px] bg-[#eef3ef] text-xs font-black text-[var(--ink-soft)]">
            <span className="absolute inset-y-0 left-0 bg-[var(--glow)]" style={{ width: `${pct * 100}%` }} />
            <span className="relative">{i + 1}</span>
          </button>;
        })}
      </div>
      <button onClick={() => { const v = ref.current; if (v) { if (v.paused) void v.play(); else v.pause(); } }} aria-label={playing ? t("player.pause") : t("player.play")} className="btn-3d btn-teal grid size-12 shrink-0 place-items-center rounded-full text-lg">{playing ? "❚❚" : "▶"}</button>
      <button onClick={() => seek(step + 1)} disabled={step === total - 1} aria-label={t("player.next")} className="grid size-11 shrink-0 place-items-center rounded-full bg-[var(--mint-wash)] text-lg font-black disabled:opacity-40 active:scale-95">›</button>
    </figcaption>
    <p className="sr-only" aria-live="polite">{t(`task.${task.id}.${step + 1}` as MessageKey)}</p>
  </figure>;
}
