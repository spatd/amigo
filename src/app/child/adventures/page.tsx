"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { Celebration } from "@/components/ami/celebration";
import { updateDemoFamily } from "@/lib/demo/family-store";
import { journeys, type Journey, type JourneyActivity } from "@/lib/demo/journeys";
import { PackBackpackLesson } from "@/components/skills/pack-backpack-lesson";
import { readSkillHistory } from "@/lib/skills/history";
import { packBackpackSkill } from "@/lib/skills/pack-backpack";
import type { SkillProgress } from "@/lib/skills/types";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const UNIT: Record<string, { bg: string; node: string; lip: string; ink: string }> = {
  peach: { bg: "bg-[#ffe7c2]", node: "#ffd98f", lip: "#e2b45a", ink: "#6e5320" },
  mint: { bg: "bg-[#cdeedd]", node: "#9fdcbc", lip: "#6cb893", ink: "#245a47" },
  lavender: { bg: "bg-[#e2dbf7]", node: "#c9bdf0", lip: "#9d8fd6", ink: "#463a78" },
  blue: { bg: "bg-[#cfeae9]", node: "#9fd7d4", lip: "#63aeaa", ink: "#1f5553" },
};
const ROW = 158;     // vertical distance between stops (room for the label and the "Start" bubble)
const AMP = 72;      // how far the trail swings left and right
const offsetOf = (unit: number, i: number) => Math.round(Math.sin(i * 1.15 + unit * .9) * AMP);

type Phase = "discover" | "watch" | "try";

export default function ChildAdventuresPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  const [active, setActive] = useState<JourneyActivity | null>(null);
  const [cheer, setCheer] = useState<MessageKey | null>(null);
  const [justDone, setJustDone] = useState<string | null>(null);
  const [attempts, setAttempts] = useState<SkillProgress[]>([]);
  const [phase, setPhase] = useState<Phase>("discover");
  const [selected, setSelected] = useState("");
  const [burst, setBurst] = useState(0);
  const voice = useAmiVoice();
  const completed = useMemo(() => child?.completedAdventureIds ?? [], [child]);

  const readAttempts = () => { try { setAttempts(readSkillHistory(localStorage).attempts.filter((item) => item.skillId === packBackpackSkill.id)); } catch { setAttempts([]); } };
  useEffect(() => {
    readAttempts();
    const id = new URLSearchParams(window.location.search).get("start");
    if (id) { const item = journeys.flatMap((j) => j.activities).find((a) => a.id === id); if (item) { setActive(item); setPhase(item.skillId ? "try" : "discover"); } }
  }, []);

  const isDone = (a: JourneyActivity) => completed.includes(a.id) || (a.skillId === packBackpackSkill.id && attempts.length > 0);
  const all = journeys.flatMap((j) => j.activities);
  const total = all.length;
  const doneCount = all.filter(isDone).length;
  const nextId = all.find((a) => !isDone(a))?.id ?? null;

  function open(a: JourneyActivity) { setActive(a); setPhase(a.skillId ? "try" : "discover"); setSelected(""); voice.play("point"); }

  function finish(activity: JourneyActivity, reflection: "help" | "again" | "tried") {
    const isNew = !completed.includes(activity.id);
    updateDemoFamily((current) => ({ ...current, children: current.children.map((item) => item.id === child?.id ? { ...item, completedAdventureIds: isNew ? [...item.completedAdventureIds, activity.id] : item.completedAdventureIds, coins: item.coins + (isNew ? 5 : 0) } : item) }));
    const key: MessageKey = reflection === "help" ? "road.cheer.help" : reflection === "again" ? "road.cheer.again" : "road.cheer.tried";
    setCheer(key);
    setJustDone(isNew ? activity.id : null);
    const journey = journeys.find((j) => j.activities.some((a) => a.id === activity.id));
    const unitDone = journey && journey.activities.every((a) => a.id === activity.id || isDone(a));
    voice.play(unitDone ? "twirl" : reflection === "again" ? "nod" : "clap");
    voice.say(t(key));
    setBurst((b) => b + 1);
    setActive(null); setPhase("discover"); setSelected("");
    window.setTimeout(() => setCheer(null), 5200);
  }

  if (!ready) return <div className="min-h-80 animate-pulse rounded-[32px] bg-white p-10" />;
  if (!child) return <div className="rounded-[32px] bg-[var(--mint-wash)] p-8 text-center shadow-[var(--kids-shadow)]"><AmiMascot size="small" className="mx-auto w-24" mood="curious" /><p className="mt-4 font-bold">{t("road.connect")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-4 inline-flex min-h-11 items-center rounded-full px-5">{t("road.connectCta")}</Link></div>;

  return <div className="pb-8">
    <header className="studio grain relative overflow-hidden rounded-[32px] p-6 sm:p-8">
      <h1 className="text-3xl text-white sm:text-4xl">{t("road.title", { name: child.name })}</h1>
      <p className="mt-2 max-w-lg font-semibold text-white/85">{t("road.lead")}</p>
      <div className="mt-5 max-w-md"><div className="progress-track bg-white/25"><motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${Math.max(4, (doneCount / total) * 100)}%` }} transition={{ duration: 1, ease: [.2, .8, .3, 1] }} /></div><p className="mt-2 text-sm font-extrabold text-white/85">{t("road.count", { done: doneCount, total })}</p></div>
    </header>

    <div className="mt-8 space-y-10">
      {journeys.map((journey, ui) => <Unit key={journey.id} journey={journey} index={ui} isDone={isDone} nextId={nextId} justDone={justDone} onOpen={open} amiCue={voice.cue} talking={voice.talking} utterance={voice.utterance} burst={burst} onAmiSeen={() => voice.play("point")} />)}
    </div>

    {/* cheer toast after finishing a stop */}
    <AnimatePresence>
      {cheer && <motion.div role="status" className="fixed inset-x-3 top-4 z-40 mx-auto flex max-w-md items-center gap-3 rounded-[24px] border border-[#cde7d7] bg-white p-3 shadow-[0_18px_40px_-14px_rgba(20,60,62,.45)]"
        initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>
        <AmiMascot size="small" className="w-14" />
        <div className="flex-1"><p className="font-bold text-[#37685d]">{t(cheer)}</p>{justDone && <p className="text-sm font-extrabold text-[#b88717]">✦ {t("road.coinsEarned")}</p>}</div>
        <Link href="/child/rewards" className="btn-3d btn-glow rounded-full px-4 py-2 text-sm">{t("road.myRewards")}</Link>
      </motion.div>}
    </AnimatePresence>

    <AnimatePresence>
      {active && <motion.div className="fixed inset-0 z-50 overflow-y-auto bg-[#163a38]/55 p-2 backdrop-blur-sm sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <motion.div className="mx-auto my-2 max-h-[96vh] max-w-3xl overflow-y-auto sm:my-5" initial={{ y: 40, scale: .97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
          {active.skillId
            ? <PackBackpackLesson onExit={() => { setActive(null); readAttempts(); }} onAttempt={() => { readAttempts(); finish(active, "tried"); }} />
            : <ActivityDialog activity={active} phase={phase} setPhase={setPhase} selected={selected} setSelected={setSelected} onClose={() => setActive(null)} onFinish={finish} />}
        </motion.div>
      </motion.div>}
    </AnimatePresence>
  </div>;
}

function Unit({ journey, index, isDone, nextId, justDone, onOpen, amiCue, talking, utterance, burst, onAmiSeen }: {
  journey: Journey; index: number; isDone: (a: JourneyActivity) => boolean; nextId: string | null; justDone: string | null; onOpen: (a: JourneyActivity) => void;
  amiCue: ReturnType<typeof useAmiVoice>["cue"]; talking: boolean; utterance: ReturnType<typeof useAmiVoice>["utterance"]; burst: number; onAmiSeen: () => void;
}) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const c = UNIT[journey.color] ?? UNIT.mint;
  const acts = journey.activities;
  const done = acts.filter(isDone).length;
  const allDone = done === acts.length;
  const stops = acts.length + 1; // + treasure chest
  const height = stops * ROW;
  const nextIndex = acts.findIndex((a) => a.id === nextId);
  const points = Array.from({ length: stops }, (_, i) => ({ x: 200 + offsetOf(index, i), y: i * ROW + 44 }));
  const d = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `C ${points[i - 1].x} ${points[i - 1].y + ROW * .55}, ${p.x} ${p.y - ROW * .55}, ${p.x} ${p.y}`)).join(" ");
  const ring = 2 * Math.PI * 18;

  return <section aria-labelledby={`unit-${journey.id}`}>
    <div className={`sticky top-2 z-20 flex items-center gap-3 rounded-[24px] ${c.bg} p-4 shadow-[0_8px_20px_-14px_rgba(20,60,62,.45)] sm:p-5`} style={{ color: c.ink }}>
      <span className="grid size-12 shrink-0 place-items-center rounded-[16px] bg-white/80 text-2xl">{journey.icon}</span>
      <div className="min-w-0 flex-1"><p className="text-xs font-extrabold opacity-80">{t("road.unit", { n: index + 1 })}</p><h2 id={`unit-${journey.id}`} className="truncate text-xl sm:text-2xl">{t(`j.${journey.id}` as MessageKey)}</h2><p className="hidden text-sm font-semibold opacity-80 sm:block">{t(`j.${journey.id}.desc` as MessageKey)}</p></div>
      <div className="relative size-14 shrink-0" aria-label={t("road.ofTotal", { done, total: acts.length })}>
        <svg viewBox="0 0 44 44" className="size-14 -rotate-90" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="5" /><motion.circle cx="22" cy="22" r="18" fill="none" stroke={c.lip} strokeWidth="5" strokeLinecap="round" strokeDasharray={ring} initial={{ strokeDashoffset: ring }} whileInView={{ strokeDashoffset: ring * (1 - done / acts.length) }} viewport={{ once: true }} transition={{ duration: .9, ease: [.2, .8, .3, 1] }} /></svg>
        <span className="absolute inset-0 grid place-items-center text-xs font-black">{done}/{acts.length}</span>
      </div>
    </div>

    <div className="relative mx-auto mt-6 w-[340px] max-w-full sm:w-[400px]" style={{ height }}>
      <svg aria-hidden="true" viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={d} fill="none" stroke="#e3ece7" strokeWidth="14" strokeLinecap="round" />
        <motion.path d={d} fill="none" stroke={c.node} strokeWidth="14" strokeLinecap="round" strokeDasharray="1 26"
          initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: .2 }} transition={{ duration: 1.6, ease: "easeInOut" }} />
      </svg>

      {acts.map((a, i) => {
        const p = points[i];
        const doneA = isDone(a);
        const isNext = a.id === nextId;
        return <Fragment key={a.id}>
          <motion.div className="absolute" style={{ left: `${(p.x / 400) * 100}%`, top: p.y - 40 }}
            initial={reduce ? false : { scale: .5, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, amount: .8 }} transition={{ type: "spring", stiffness: 380, damping: 18, delay: i * .05 }}>
            <div className="relative -translate-x-1/2">
              {isNext && <motion.span className="absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[var(--line)] bg-white px-3 py-1 text-sm font-black uppercase tracking-wide text-[var(--studio-deep)] shadow-[0_3px_0_var(--line)]"
                animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}>{t("road.start")}</motion.span>}
              {isNext && <span aria-hidden="true" className="pulse-ring absolute inset-0 rounded-full text-[var(--studio)]" />}
              <motion.button onClick={() => onOpen(a)} aria-label={`${t(`act.${a.id}` as MessageKey)}${doneA ? ` · ${t("road.done")}` : ""}`}
                className="relative grid size-20 place-items-center rounded-full text-3xl transition-[filter] hover:brightness-105"
                style={{ background: doneA ? "var(--glow)" : isNext ? "var(--studio)" : "#ffffff", boxShadow: `0 7px 0 ${doneA ? "var(--glow-lip)" : isNext ? "var(--studio-deep)" : c.lip}`, border: !doneA && !isNext ? `3px solid ${c.node}` : undefined }}
                whileHover={reduce ? undefined : { y: -3 }} whileTap={{ y: 6, boxShadow: "0 1px 0 rgba(0,0,0,.15)" }}
                animate={justDone === a.id && !reduce ? { scale: [1, 1.25, .95, 1], rotate: [0, -10, 8, 0] } : undefined} transition={{ duration: .7 }}>
                {doneA ? <svg viewBox="0 0 24 24" className="size-9 text-[#7a5d12]" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 16.7l-5.5 3.1 1.2-6.2-4.6-4.3 6.2-.8z" /></svg> : <span aria-hidden="true">{a.icon}</span>}
              </motion.button>
              <AnimatePresence>{justDone === a.id && <motion.span className="absolute -right-10 -top-3 font-display text-lg text-[#b88717]" initial={{ opacity: 0, y: 6 }} animate={{ opacity: [0, 1, 1, 0], y: -30 }} transition={{ duration: 1.8 }}>+5 ✦</motion.span>}</AnimatePresence>
              <p className="absolute left-1/2 top-[92px] w-36 -translate-x-1/2 text-center text-[13px] font-extrabold leading-tight text-[var(--ink)]">{t(`act.${a.id}` as MessageKey)}</p>
            </div>
          </motion.div>
          {isNext && i === nextIndex && <AmiBeside x={p.x} y={p.y} cue={amiCue} talking={talking} utterance={utterance} burst={burst} onSeen={onAmiSeen} />}
        </Fragment>;
      })}

      {/* treasure chest at the end of the unit */}
      <motion.div className="absolute" style={{ left: `${(points[stops - 1].x / 400) * 100}%`, top: points[stops - 1].y - 40 }} initial={reduce ? false : { scale: .5, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 300, damping: 16 }}>
        <Link href="/child/rewards" className="relative block -translate-x-1/2 text-center" aria-label={`${t("road.chest")}: ${t("road.chestNote")}`}>
          <motion.span className="grid size-20 place-items-center rounded-[26px] text-4xl" style={{ background: allDone ? "var(--glow)" : "#f1efe7", boxShadow: `0 7px 0 ${allDone ? "var(--glow-lip)" : "#d9d5c6"}` }}
            animate={allDone && !reduce ? { rotate: [0, -8, 8, -4, 0] } : undefined} transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}>{allDone ? "🎁" : "🧰"}</motion.span>
          <span className="mt-2 block w-32 -translate-x-[24px] text-[13px] font-extrabold text-[var(--ink-soft)]">{t("road.chestNote")}</span>
        </Link>
      </motion.div>
    </div>
  </section>;
}

/** 3D Ami standing beside the next stop, pointing at it when it scrolls into view. */
function AmiBeside({ x, y, cue, talking, utterance, burst, onSeen }: { x: number; y: number; cue: ReturnType<typeof useAmiVoice>["cue"]; talking: boolean; utterance: ReturnType<typeof useAmiVoice>["utterance"]; burst: number; onSeen: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: .6 });
  const seenRef = useRef(onSeen);
  seenRef.current = onSeen;
  useEffect(() => { if (seen) { const timer = window.setTimeout(() => seenRef.current(), 500); return () => window.clearTimeout(timer); } }, [seen]);
  return <div ref={ref} className="pointer-events-auto absolute hidden sm:block" style={{ left: `calc(${(x / 400) * 100}% - 250px)`, top: y - 130, width: 210, height: 210 }}>
    <AmiMascot size="large" className="!h-full !w-full" cue={cue} talking={talking} utterance={utterance} headroom={.6} shadowColor="#9ab8ae" />
    <Celebration burst={burst} />
  </div>;
}

function ActivityDialog({ activity, phase, setPhase, selected, setSelected, onClose, onFinish }: {
  activity: JourneyActivity; phase: Phase; setPhase: (p: Phase) => void; selected: string; setSelected: (s: string) => void; onClose: () => void; onFinish: (a: JourneyActivity, r: "help" | "again" | "tried") => void;
}) {
  const { t } = useI18n();
  const opts = ["opt.try", "opt.show", "opt.help", "opt.not"] as const;
  const title = t(`act.${activity.id}` as MessageKey);
  return <section role="dialog" aria-modal="true" aria-labelledby="activity-title" className="mx-auto w-full max-w-xl rounded-[32px] bg-white p-5 shadow-2xl sm:p-7">
    <div className="flex items-center justify-between">
      <p className="rounded-full bg-[var(--mint-wash)] px-3 py-1.5 text-xs font-extrabold text-[#52786d]">{t(`phase.${phase}`)}</p>
      <button onClick={onClose} aria-label={t("phase.pause")} className="grid size-11 place-items-center rounded-full bg-[#f2f0e7] text-2xl active:scale-95">×</button>
    </div>
    <div className="mt-4 flex items-center justify-center gap-3 rounded-[26px] bg-[var(--mint-wash)] py-4">
      <AmiMascot size="small" className="w-24" />
      <motion.div key={phase} initial={{ scale: .6, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 320, damping: 12 }} className="grid size-16 place-items-center rounded-[22px] bg-white text-4xl shadow-sm">{activity.icon}</motion.div>
    </div>
    {/* phase steps, like a tiny progress bar */}
    <div className="mt-4 flex gap-1.5" aria-hidden="true">{(["discover", "watch", "try"] as const).map((p, i) => <span key={p} className={`h-2 flex-1 rounded-full transition-colors duration-300 ${(["discover", "watch", "try"] as const).indexOf(phase) >= i ? "bg-[var(--glow)]" : "bg-[#eef0ea]"}`} />)}</div>
    <AnimatePresence mode="wait">
      <motion.div key={phase} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: .22, ease: [.23, 1, .32, 1] }}>
        <h2 id="activity-title" className="mt-4 text-2xl">{phase === "discover" ? title : phase === "watch" ? t("phase.watchTitle") : t("phase.tryTitle")}</h2>
        <p className="mt-2 text-lg leading-relaxed text-[#526f67]">{phase === "discover" ? t(`act.${activity.id}.d` as MessageKey) : phase === "watch" ? t("phase.watchBody") : t("phase.tryBody")}</p>
        {phase === "try" && <div className="mt-4 grid grid-cols-2 gap-3">{opts.map((o) => <button key={o} onClick={() => setSelected(o)} aria-pressed={selected === o} className={`chip-3d min-h-[58px] rounded-2xl border-2 px-3 font-bold ${selected === o ? "border-[var(--teal)] bg-[var(--mint-wash)] text-[#126c65]" : "border-[#e7ece3] bg-white text-[#526f67]"}`}>{t(o)}</button>)}</div>}
      </motion.div>
    </AnimatePresence>
    <div className="mt-5 flex flex-wrap gap-2">
      {phase === "discover" ? <button onClick={() => setPhase("watch")} className="btn-3d btn-teal min-h-12 flex-1 rounded-full px-5">{t("phase.see")}</button>
        : phase === "watch" ? <button onClick={() => setPhase("try")} className="btn-3d btn-teal min-h-12 flex-1 rounded-full px-5">{t("phase.ready")}</button>
          : <><button onClick={() => onFinish(activity, selected === "opt.help" ? "help" : "tried")} className="btn-3d btn-teal min-h-12 flex-1 rounded-full px-5">{selected === "opt.not" ? t("phase.stop") : t("phase.enough")}</button><button onClick={() => onFinish(activity, "again")} className="btn-3d btn-glow min-h-12 rounded-full px-5">{t("phase.later")}</button></>}
    </div>
    <p className="mt-3 text-center text-xs text-[#89948d]">{t("phase.charge")}</p>
  </section>;
}
