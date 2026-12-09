"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { Celebration } from "@/components/ami/celebration";
import { AmiCoin, CoinAmount } from "@/components/coins/ami-coin";
import { emitCoins } from "@/components/coins/coin-fly";
import { successChime } from "@/lib/sfx";
import { TutorialPlayer } from "@/components/tasks/tutorial-player";
import { Sticker } from "@/components/stickers/sticker";
import { FamilyTasks } from "@/components/tasks/family-tasks";
import { completeTask, doneToday, lessonCoins, type DemoChild } from "@/lib/demo/family-store";
import { ALL_TASKS, UNITS, type Task, type Unit } from "@/lib/tasks/catalog";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const COLOR: Record<Unit["color"], { bg: string; node: string; lip: string; ink: string }> = {
  peach: { bg: "bg-[#ffe7c2]", node: "#ffd98f", lip: "#e2b45a", ink: "#6e5320" },
  mint: { bg: "bg-[#cdeedd]", node: "#9fdcbc", lip: "#6cb893", ink: "#245a47" },
  lavender: { bg: "bg-[#e2dbf7]", node: "#c9bdf0", lip: "#9d8fd6", ink: "#463a78" },
  blue: { bg: "bg-[#cfeae9]", node: "#9fd7d4", lip: "#63aeaa", ink: "#1f5553" },
};
const ROW = 158;
const AMP = 72;
const offsetOf = (unit: number, i: number) => Math.round(Math.sin(i * 1.15 + unit * .9) * AMP);
const UNIT_BONUS = 100;

type Voice = ReturnType<typeof useAmiVoice>;

export default function ChildAdventuresPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  const [active, setActive] = useState<{ task: Task; unit: Unit } | null>(null);
  const [toast, setToast] = useState<{ key: MessageKey; n: number; bonus: boolean } | null>(null);
  const [justDone, setJustDone] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const voice = useAmiVoice();

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("start");
    const unit = UNITS.find((u) => u.tasks.some((tk) => tk.id === id));
    const task = unit?.tasks.find((tk) => tk.id === id);
    if (unit && task) setActive({ task, unit });
  }, []);

  if (!ready) return <div className="min-h-80 animate-pulse rounded-[32px] bg-white p-10" />;
  if (!child) return <div className="rounded-[32px] bg-[var(--mint-wash)] p-8 text-center shadow-[var(--kids-shadow)]"><AmiMascot size="small" className="mx-auto w-24" mood="curious" /><p className="mt-4 font-bold">{t("road.connect")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-4 inline-flex min-h-11 items-center rounded-full px-5">{t("road.connectCta")}</Link></div>;

  const ever = (id: string) => child.completedAdventureIds.includes(id);
  const total = ALL_TASKS.length;
  const doneCount = ALL_TASKS.filter((tk) => ever(tk.id)).length;
  const nextId = ALL_TASKS.find((tk) => !doneToday(child, tk.id))?.id ?? null;
  const coinsOf = (task: Task) => lessonCoins(family, task.id, task.coins);

  function finish(task: Task, unit: Unit, from: { x: number; y: number }) {
    if (!child) return;
    const unitWasDone = unit.tasks.every((tk) => ever(tk.id));
    let earned = completeTask(child.id, task.id, coinsOf(task));
    const unitNowDone = !unitWasDone && unit.tasks.every((tk) => tk.id === task.id || ever(tk.id));
    if (unitNowDone && earned) earned += completeTask(child.id, `unit-${unit.id}`, UNIT_BONUS);
    if (earned) emitCoins(earned, from);
    setJustDone(earned ? task.id : null);
    setToast({ key: earned ? "task.earned" : "task.doneToday", n: earned, bonus: unitNowDone && earned > 0 });
    voice.play(unitNowDone ? "twirl" : earned ? "clap" : "nod");
    // finishing a task sounds like a win and the coins clink in; Ami only speaks when nothing was earned
    if (earned) successChime(); else voice.say(t("task.doneToday"));
    if (earned) setBurst((b) => b + 1);
    setActive(null);
    window.setTimeout(() => setToast(null), 4800);
  }

  return <div className="pb-8">
    <header className="studio grain relative overflow-hidden rounded-[32px] p-6 sm:p-8">
      <h1 className="text-3xl text-white sm:text-4xl">{t("road.title", { name: child.name })}</h1>
      <p className="mt-2 max-w-lg font-semibold text-white/85">{t("road.lead")}</p>
      <div className="mt-5 max-w-md"><div className="progress-track bg-white/25"><motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${Math.max(4, (doneCount / total) * 100)}%` }} transition={{ duration: 1, ease: [.2, .8, .3, 1] }} /></div><p className="mt-2 text-sm font-extrabold text-white/85">{t("road.count", { done: doneCount, total })}</p></div>
    </header>

    <FamilyTasks child={child} family={family} onClaim={() => { successChime(); voice.play("clap"); voice.sayLine("ftask.sent", t("ftask.sent")); setBurst((b) => b + 1); }} />

    <div className="mt-8 space-y-10">
      {UNITS.map((unit, ui) => <UnitPath key={unit.id} unit={unit} index={ui} child={child} coinsOf={coinsOf} nextId={nextId} justDone={justDone} onOpen={(task) => { setActive({ task, unit }); voice.play("point"); }} voice={voice} burst={burst} />)}
    </div>

    <AnimatePresence>
      {toast && <motion.div role="status" className="fixed inset-x-3 top-4 z-40 mx-auto flex max-w-md items-center gap-3 rounded-[24px] border border-[#f0dfa6] bg-white p-3 shadow-[0_18px_40px_-14px_rgba(20,60,62,.45)]"
        initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -60, opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 30 }}>
        <AmiCoin size={44} tone={toast.bonus ? "lilac" : "gold"} spin />
        <div className="flex-1"><p className="font-bold text-[#5b4614]">{t(toast.key, { n: toast.n })}</p>{toast.bonus && <p className="text-sm font-extrabold text-[#7a62b8]">✦ {t("road.unitBonus")} +{UNIT_BONUS}</p>}</div>
        <Link href="/child/rewards" className="btn-3d btn-glow rounded-full px-4 py-2 text-sm">{t("road.myRewards")}</Link>
      </motion.div>}
    </AnimatePresence>

    <AnimatePresence>
      {active && <TaskDialog key={active.task.id} task={active.task} unit={active.unit} child={child} coins={coinsOf(active.task)} voice={voice} onClose={() => setActive(null)} onFinish={finish} />}
    </AnimatePresence>
  </div>;
}

function UnitPath({ unit, index, child, coinsOf, nextId, justDone, onOpen, voice, burst }: { unit: Unit; index: number; child: DemoChild; coinsOf: (t: Task) => number; nextId: string | null; justDone: string | null; onOpen: (t: Task) => void; voice: Voice; burst: number }) {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const c = COLOR[unit.color];
  const done = unit.tasks.filter((tk) => child.completedAdventureIds.includes(tk.id)).length;
  const allDone = done === unit.tasks.length;
  const stops = unit.tasks.length + 1;
  const height = stops * ROW;
  const points = Array.from({ length: stops }, (_, i) => ({ x: 200 + offsetOf(index, i), y: i * ROW + 44 }));
  const d = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `C ${points[i - 1].x} ${points[i - 1].y + ROW * .55}, ${p.x} ${p.y - ROW * .55}, ${p.x} ${p.y}`)).join(" ");
  const ring = 2 * Math.PI * 18;

  return <section aria-labelledby={`unit-${unit.id}`}>
    <div className={`sticky top-2 z-20 flex items-center gap-3 rounded-[24px] ${c.bg} p-4 shadow-[0_8px_20px_-14px_rgba(20,60,62,.45)] sm:p-5`} style={{ color: c.ink }}>
      <span className="grid size-14 shrink-0 place-items-center rounded-[18px] bg-white/80"><Sticker id={`unit-${unit.id}`} size={44} /></span>
      <div className="min-w-0 flex-1"><p className="text-xs font-extrabold opacity-80">{t("road.unit", { n: index + 1 })}</p><h2 id={`unit-${unit.id}`} className="truncate text-xl sm:text-2xl">{t(`unit.${unit.id}`)}</h2><p className="hidden text-sm font-semibold opacity-80 sm:block">{t(`unit.${unit.id}.desc`)}</p></div>
      <div className="relative size-14 shrink-0" aria-label={t("road.ofTotal", { done, total: unit.tasks.length })}>
        <svg viewBox="0 0 44 44" className="size-14 -rotate-90" aria-hidden="true"><circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="5" /><motion.circle cx="22" cy="22" r="18" fill="none" stroke={c.lip} strokeWidth="5" strokeLinecap="round" strokeDasharray={ring} initial={{ strokeDashoffset: ring }} whileInView={{ strokeDashoffset: ring * (1 - done / unit.tasks.length) }} viewport={{ once: true }} transition={{ duration: .9, ease: [.2, .8, .3, 1] }} /></svg>
        <span className="absolute inset-0 grid place-items-center text-xs font-black">{done}/{unit.tasks.length}</span>
      </div>
    </div>

    <div className="relative mx-auto mt-6 w-[340px] max-w-full sm:w-[400px]" style={{ height }}>
      <svg aria-hidden="true" viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
        <path d={d} fill="none" stroke="#e3ece7" strokeWidth="14" strokeLinecap="round" />
        <motion.path d={d} fill="none" stroke={c.node} strokeWidth="14" strokeLinecap="round" strokeDasharray="1 26" initial={reduce ? false : { pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true, amount: .2 }} transition={{ duration: 1.6, ease: "easeInOut" }} />
      </svg>

      {unit.tasks.map((task, i) => {
        const p = points[i];
        const today = doneToday(child, task.id);
        const isNext = task.id === nextId;
        return <Fragment key={task.id}>
          <motion.div className="absolute" style={{ left: `${(p.x / 400) * 100}%`, top: p.y - 40 }} initial={reduce ? false : { scale: .5, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, amount: .8 }} transition={{ type: "spring", stiffness: 380, damping: 18, delay: i * .05 }}>
            <div className="relative -translate-x-1/2">
              {isNext && <motion.button type="button" onClick={() => onOpen(task)} className="absolute -top-12 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-[var(--line)] bg-white px-4 py-1.5 text-sm font-black uppercase tracking-wide text-[var(--studio-deep)] shadow-[0_3px_0_var(--line)] active:translate-y-[2px] active:shadow-none" animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}>{t("road.start")} ▸</motion.button>}
              {isNext && <span aria-hidden="true" className="pulse-ring absolute inset-0 rounded-full text-[var(--studio)]" />}
              <motion.button onClick={() => onOpen(task)} aria-label={`${t(`task.${task.id}` as MessageKey)}${today ? ` · ${t("road.todayDone")}` : ""}`}
                className="relative grid size-20 place-items-center rounded-full text-3xl transition-[filter] hover:brightness-105"
                style={{ background: today ? "var(--glow)" : isNext ? "var(--studio)" : "#ffffff", boxShadow: `0 7px 0 ${today ? "var(--glow-lip)" : isNext ? "var(--studio-deep)" : c.lip}`, border: !today && !isNext ? `3px solid ${c.node}` : undefined }}
                whileHover={reduce ? undefined : { y: -3 }} whileTap={{ y: 6, boxShadow: "0 1px 0 rgba(0,0,0,.15)" }}
                animate={justDone === task.id && !reduce ? { scale: [1, 1.25, .95, 1], rotate: [0, -10, 8, 0] } : undefined} transition={{ duration: .7 }}>
                {today ? <svg viewBox="0 0 24 24" className="size-9 text-[#7a5d12]" fill="currentColor" aria-hidden="true"><path d="M12 2.8l2.7 5.7 6.2.8-4.6 4.3 1.2 6.2L12 16.7l-5.5 3.1 1.2-6.2-4.6-4.3 6.2-.8z" /></svg> : <Sticker id={task.id} size={52} />}
                <span className="absolute -bottom-2 -right-3"><CoinAmount amount={coinsOf(task)} className="!px-1.5 !py-0.5 text-[11px] shadow-sm" /></span>
              </motion.button>
              <button type="button" onClick={() => onOpen(task)} className="absolute left-1/2 top-[96px] w-36 -translate-x-1/2 text-center text-[13px] font-extrabold leading-tight text-[var(--ink)]">{t(`task.${task.id}` as MessageKey)}</button>
            </div>
          </motion.div>
          {isNext && <AmiBeside x={p.x} y={p.y} voice={voice} burst={burst} />}
        </Fragment>;
      })}

      <motion.div className="absolute" style={{ left: `${(points[stops - 1].x / 400) * 100}%`, top: points[stops - 1].y - 40 }} initial={reduce ? false : { scale: .5, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true }} transition={{ type: "spring", stiffness: 300, damping: 16 }}>
        <Link href="/child/rewards" className="relative block -translate-x-1/2 text-center" aria-label={`${t("road.chest")}: ${t("road.chestNote")}`}>
          <motion.span className="grid size-20 place-items-center rounded-[26px]" style={{ background: allDone ? "#efe7ff" : "#f1efe7", boxShadow: `0 7px 0 ${allDone ? "#b8a5ea" : "#d9d5c6"}` }}
            animate={allDone && !reduce ? { rotate: [0, -8, 8, -4, 0] } : undefined} transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}>
            {allDone ? <AmiCoin size={46} tone="lilac" spin /> : <Sticker id="chest" size={56} />}
          </motion.span>
          <span className="mt-2 block w-32 -translate-x-[24px] text-[13px] font-extrabold text-[var(--ink-soft)]">{allDone ? `+${UNIT_BONUS} ✦` : t("road.chestNote")}</span>
        </Link>
      </motion.div>
    </div>
  </section>;
}

function AmiBeside({ x, y, voice, burst }: { x: number; y: number; voice: Voice; burst: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true, amount: .6 });
  const playRef = useRef(voice.play);
  playRef.current = voice.play;
  useEffect(() => { if (seen) { const timer = window.setTimeout(() => playRef.current("point"), 500); return () => window.clearTimeout(timer); } }, [seen]);
  return <div ref={ref} className="pointer-events-auto absolute hidden sm:block" style={{ left: `calc(${(x / 400) * 100}% - 250px)`, top: y - 130, width: 210, height: 210 }}>
    <AmiMascot size="large" className="!h-full !w-full" cue={voice.cue} talking={voice.talking} utterance={voice.utterance} headroom={.6} shadowColor="#9ab8ae" />
    <Celebration burst={burst} />
  </div>;
}

function TaskDialog({ task, unit, child, coins, voice, onClose, onFinish }: { task: Task; unit: Unit; child: DemoChild; coins: number; voice: Voice; onClose: () => void; onFinish: (task: Task, unit: Unit, from: { x: number; y: number }) => void }) {
  const { t } = useI18n();
  const [watched, setWatched] = useState(false);
  const already = doneToday(child, task.id);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return <motion.div className="fixed inset-0 z-50 overflow-y-auto bg-[#163a38]/55 p-2 backdrop-blur-sm sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
    <motion.section role="dialog" aria-modal="true" aria-labelledby="task-title" className="mx-auto my-2 w-full max-w-4xl rounded-[32px] bg-[var(--paper)] p-4 shadow-2xl sm:my-6 sm:p-6"
      initial={{ y: 40, scale: .97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
      <div className="flex items-start gap-3">
        <span className="grid size-16 shrink-0 place-items-center rounded-[20px] bg-white shadow-sm"><Sticker id={task.id} size={52} /></span>
        <div className="min-w-0 flex-1"><p className="text-sm font-bold text-[var(--ink-soft)]">{t("task.watch")}</p><h2 id="task-title" className="text-2xl sm:text-3xl">{t(`task.${task.id}` as MessageKey)}</h2><p className="text-sm text-[var(--ink-soft)]">{t(`task.${task.id}.d` as MessageKey)}</p></div>
        <button onClick={onClose} aria-label={t("task.close")} className="grid size-11 shrink-0 place-items-center rounded-full bg-white text-2xl shadow-sm active:scale-95">×</button>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_220px]">
        <TutorialPlayer task={task} color={unit.color} onStepSpeak={(text) => voice.say(text)} onNarrating={voice.lipSync} onFinished={() => { setWatched(true); voice.play("nod"); }} />
        <div className="studio relative hidden overflow-hidden rounded-[26px] lg:block"><div className="absolute inset-0"><AmiMascot size="large" className="!h-full !w-full" cue={voice.cue} talking={voice.talking} utterance={voice.utterance} headroom={.6} shadowColor="#1d625f" /></div></div>
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-extrabold text-[#6d5216] shadow-sm">{t("task.reward")}: <AmiCoin size={26} spin /> {coins} {t("coin.name")}</span>
        {already ? <span className="rounded-full bg-[var(--mint-wash)] px-4 py-2 text-sm font-bold text-[#37685d]">✓ {t("task.doneToday")}</span> : null}
        <motion.button onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); onFinish(task, unit, { x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}
          animate={watched && !already ? { scale: [1, 1.06, 1] } : undefined} transition={{ duration: .9, repeat: watched ? Infinity : 0 }}
          className={`btn-3d ml-auto min-h-14 rounded-full px-8 text-lg ${already ? "btn-white" : "btn-glow"}`}><span className="inline-flex items-center gap-2">{t("task.did")} {already ? null : <Sticker id="party" size={30} />}</span></motion.button>
      </div>
    </motion.section>
  </motion.div>;
}
