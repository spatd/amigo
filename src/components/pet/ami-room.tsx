"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { Celebration } from "@/components/ami/celebration";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { pop, successChime } from "@/lib/sfx";
import { Sticker } from "@/components/stickers/sticker";
import { AmiCoin } from "@/components/coins/ami-coin";
import { usePet } from "@/components/pet/use-pet";
import { createTalkBack, type TalkBack } from "@/components/pet/talk-back";
import { StarGame } from "@/components/pet/star-game";
import { carePet, equipCosmetic, feedPet } from "@/lib/demo/family-store";
import { COSMETICS, FOODS, NEEDS, foodById, type Need, type Slot } from "@/lib/pet/catalog";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const NEED_STICKER: Record<Need, string> = { hunger: "apple", joy: "star", energy: "bedtime", clean: "unit-clean" };
type Panel = null | "food" | "wardrobe" | "game";

function NeedRing({ need, value }: { need: Need; value: number }) {
  const { t } = useI18n();
  const r = 25, len = 2 * Math.PI * r;
  const color = value > 60 ? "#56c39a" : value > 30 ? "#f2b940" : "#ef7d6b";
  return <div className="flex flex-col items-center gap-1" title={`${t(`pet.need.${need}` as MessageKey)}: ${Math.round(value)}%`}>
    <div className="relative grid size-[52px] place-items-center sm:size-[60px]">
      <svg viewBox="0 0 60 60" className="absolute inset-0 -rotate-90" aria-hidden="true"><circle cx="30" cy="30" r={r} fill="white" stroke="rgba(20,60,62,.08)" strokeWidth="6" /><motion.circle cx="30" cy="30" r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeDasharray={len} animate={{ strokeDashoffset: len * (1 - value / 100) }} transition={{ type: "spring", stiffness: 120, damping: 20 }} /></svg>
      <motion.span animate={value < 30 ? { scale: [1, 1.12, 1] } : { scale: 1 }} transition={{ duration: 1.2, repeat: value < 30 ? Infinity : 0 }}><Sticker id={NEED_STICKER[need]} size={32} /></motion.span>
    </div>
    <span className="text-[11px] font-extrabold text-[var(--ink-soft)]">{t(`pet.need.${need}` as MessageKey)}</span>
    <span className="sr-only">{Math.round(value)}%</span>
  </div>;
}

/** Ami's home: a Talking-Tom style pet room with needs, food, a bath, a nap, a game, a wardrobe and talk-back. */
export function AmiRoom() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { child, pet, stats, lowest, sleeping, ready } = usePet();
  const voice = useAmiVoice();
  const [panel, setPanel] = useState<Panel>(null);
  const [washing, setWashing] = useState(0); // rubs so far, 0 = not washing
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number }[]>([]);
  const [flying, setFlying] = useState<{ id: number; food: string; from: DOMRect } | null>(null);
  const [hearts, setHearts] = useState(0);
  const [burst, setBurst] = useState(0);
  const [bubble, setBubble] = useState<string | null>(null);
  const [mic, setMic] = useState<"idle" | "rec" | "play" | "denied">("idle");
  const stage = useRef<HTMLDivElement>(null);
  const talk = useRef<TalkBack | null>(null);
  const bubbleTimer = useRef(0);
  const lipSync = voice.lipSync;

  useEffect(() => {
    talk.current = createTalkBack({ onPlay: () => { setMic("play"); lipSync(true); }, onEnd: () => { setMic("idle"); lipSync(false); }, onError: () => setMic("denied") });
    return () => talk.current?.dispose();
  }, [lipSync]);

  const say = (key: MessageKey, speak = true) => {
    const text = t(key, { name: child?.name ?? "" });
    setBubble(text);
    window.clearTimeout(bubbleTimer.current);
    bubbleTimer.current = window.setTimeout(() => setBubble(null), 3800);
    if (speak) voice.sayLine(key, text);
  };

  // greet with whatever Ami needs most
  const greeted = useRef(false);
  useEffect(() => {
    if (!ready || !child || greeted.current) return;
    greeted.current = true;
    const timer = window.setTimeout(() => { voice.play("wave"); say(sleeping ? "pet.say.sleeping" : stats[lowest] < 40 ? (`pet.say.${lowest}` as MessageKey) : "pet.say.hello"); }, 700);
    return () => window.clearTimeout(timer);
  }, [ready, child]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ready) return <div className="min-h-[520px] animate-pulse rounded-[36px] bg-[#e5f4eb]" />;
  if (!child) return null;

  const outfit = { head: pet.equipped.head, face: pet.equipped.face, neck: pet.equipped.neck };
  const pantry = FOODS.filter((f) => (pet.inventory[f.id] ?? 0) > 0);

  function feed(foodId: string, el: HTMLElement) {
    if (!child || sleeping) return;
    setFlying({ id: Date.now(), food: foodId, from: el.getBoundingClientRect() });
    window.setTimeout(() => {
      if (feedPet(child.id, foodId)) {
        pop();
        voice.play("nod");
        say((foodById(foodId)?.joy ?? 0) > 8 ? "pet.say.yummyTreat" : "pet.say.yummy");
        setHearts((h) => h + 1);
      }
      setFlying(null);
    }, reduce ? 50 : 750);
  }

  function rub(e: React.PointerEvent) {
    if (!washing || !child || !stage.current) return;
    const r = stage.current.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setBubbles((b) => [...b.slice(-24), { id, x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }]);
    window.setTimeout(() => setBubbles((b) => b.filter((x) => x.id !== id)), 1400);
    const next = washing + 1;
    setWashing(next);
    if (next >= 22) { carePet(child.id, "wash"); setWashing(0); successChime(); voice.play("twirl"); say("pet.say.washed"); setBurst((n) => n + 1); }
  }

  function tapAmi() {
    if (!child) return;
    if (washing) return;
    if (sleeping) { say("pet.say.zzz", false); return; }
    carePet(child.id, "pet");
    voice.play(["dance", "twirl", "cheer", "clap"][Math.floor(Math.random() * 4)] as "dance");
    say("pet.say.tickle");
    setHearts((h) => h + 1);
  }

  const actions: { id: string; sticker: string; label: MessageKey; on: () => void; active?: boolean; disabled?: boolean }[] = [
    { id: "food", sticker: "apple", label: "pet.act.feed", on: () => setPanel(panel === "food" ? null : "food"), active: panel === "food", disabled: sleeping },
    { id: "wash", sticker: "unit-clean", label: "pet.act.wash", on: () => { setPanel(null); setWashing(washing ? 0 : 1); if (!washing) say("pet.say.washHint", false); }, active: washing > 0, disabled: sleeping },
    { id: "play", sticker: "star", label: "pet.act.play", on: () => setPanel("game"), disabled: sleeping || stats.energy < 15 },
    { id: "sleep", sticker: "bedtime", label: sleeping ? "pet.act.wake" : "pet.act.sleep", on: () => { setPanel(null); setWashing(0); if (sleeping) { carePet(child.id, "wake"); voice.play("cheer"); say("pet.say.morning"); } else { carePet(child.id, "sleep"); voice.play("sleepy"); } }, active: sleeping },
    { id: "wardrobe", sticker: "party-hat", label: "pet.act.dress", on: () => setPanel(panel === "wardrobe" ? null : "wardrobe"), active: panel === "wardrobe", disabled: sleeping },
  ];

  return <div className="space-y-4">
    {/* the room */}
    <section ref={stage} onPointerMove={(e) => { if (e.buttons || e.pointerType === "mouse") rub(e); }} onPointerDown={rub}
      className={`relative overflow-hidden rounded-[36px] shadow-[var(--kids-shadow)] transition-colors duration-700 ${washing ? "cursor-grab" : ""}`}
      style={{ background: sleeping ? "linear-gradient(180deg,#26305a 0%,#3a3f78 62%,#4a4f8a 62%,#3d4177 100%)" : "linear-gradient(180deg,#d9f1e6 0%,#c4e9da 62%,#f4dcc4 62%,#ecd0b4 100%)" }}>
      {/* window */}
      <div aria-hidden="true" className="absolute left-[7%] top-[27%] h-[26%] w-[20%] max-w-40 rounded-[22px] border-[6px] border-white/90 shadow-inner transition-colors duration-700" style={{ background: sleeping ? "radial-gradient(circle at 70% 30%,#fff6c8 0 9%,#2c3468 10%)" : "linear-gradient(#bfe6ff,#e9f7ff)" }}>
        {!sleeping && <motion.span className="absolute left-[12%] top-[22%] h-[18%] w-[40%] rounded-full bg-white" animate={reduce ? undefined : { x: [0, 14, 0] }} transition={{ duration: 9, repeat: Infinity }} />}
      </div>
      {/* shelf with owned things */}
      <div aria-hidden="true" className="absolute right-[6%] top-[13%] flex items-end gap-1"><Sticker id="teddy" size={44} /><Sticker id="book" size={36} /><Sticker id="water-plant" size={42} /></div>
      <div aria-hidden="true" className="absolute right-[5%] top-[calc(13%+44px)] h-2 w-36 rounded-full bg-[#d8b48e]" />
      {/* rug */}
      <div aria-hidden="true" className="absolute bottom-[6%] left-1/2 h-[16%] w-[62%] -translate-x-1/2 rounded-[50%] bg-[#e8dcf8]/80" />

      {/* needs */}
      <div className="relative z-10 p-3 sm:p-4">
        <div className="mx-auto flex w-fit max-w-full flex-wrap justify-center gap-2 rounded-[26px] bg-white/75 px-4 py-2.5 shadow-[0_8px_20px_-14px_rgba(20,60,62,.5)] backdrop-blur sm:mx-0 sm:gap-4">
          {NEEDS.map((n) => <NeedRing key={n} need={n} value={stats[n]} />)}
        </div>
      </div>

      {/* Ami */}
      <div className="relative z-[5] mx-auto -mt-4 h-[330px] w-full max-w-[460px] sm:h-[440px]">
        <AmiMascot size="large" className="!h-full !w-full" interactive={!washing} onTap={tapAmi} cue={voice.cue} talking={voice.talking || mic === "play"} utterance={voice.utterance} outfit={outfit} headroom={.5} shadowColor={sleeping ? "#151a3a" : "#8a7a64"} />
        <Celebration burst={burst} />
        {/* speech bubble */}
        <AnimatePresence>{bubble && <motion.p key={bubble} role="status" className="absolute left-1/2 top-2 z-20 max-w-[80%] -translate-x-1/2 rounded-[20px] bg-white px-4 py-2 text-center font-display text-lg text-[var(--ink)] shadow-[0_10px_24px_-12px_rgba(20,60,62,.45)]" initial={{ opacity: 0, y: 10, scale: .9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>{bubble}</motion.p>}</AnimatePresence>
        {/* hearts */}
        <AnimatePresence>{hearts > 0 && Array.from({ length: 5 }, (_, i) => <motion.span key={`${hearts}-${i}`} aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3 text-2xl" initial={{ opacity: 0, x: 0, y: 0, scale: .4 }} animate={{ opacity: [0, 1, 0], x: (i - 2) * 34, y: -110 - (i % 2) * 30, scale: 1 }} transition={{ duration: 1.3, delay: i * .06 }}><Sticker id="heart" size={30} /></motion.span>)}</AnimatePresence>
        {/* sleep */}
        <AnimatePresence>{sleeping && Array.from({ length: 3 }, (_, i) => <motion.span key={i} aria-hidden="true" className="pointer-events-none absolute left-[60%] top-[18%] font-display text-3xl text-white/90" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0], x: [0, 30 + i * 10], y: [0, -70 - i * 14], scale: [.6, 1.2] }} transition={{ duration: 2.6, repeat: Infinity, delay: i * .8 }}>z</motion.span>)}</AnimatePresence>
      </div>
      {/* soap bubbles while washing */}
      {bubbles.map((b) => <motion.span key={b.id} aria-hidden="true" className="pointer-events-none absolute z-20 size-7 rounded-full border-2 border-white/90 bg-white/40 shadow-[inset_-3px_-3px_6px_rgba(160,200,255,.6)]" style={{ left: `${b.x}%`, top: `${b.y}%` }} initial={{ scale: .2, opacity: 1 }} animate={{ scale: [0.2, 1.3, 1], y: -40, opacity: [1, 1, 0] }} transition={{ duration: 1.3 }} />)}
      {washing > 0 && <div className="absolute inset-x-0 bottom-4 z-20 mx-auto w-fit rounded-full bg-white/90 px-4 py-2 text-sm font-extrabold text-[var(--ink)] shadow">{t("pet.washProgress")} <span className="ml-2 inline-block h-2 w-24 overflow-hidden rounded-full bg-[#e6eef0] align-middle"><span className="block h-full rounded-full bg-[#7cc4c0] transition-all" style={{ width: `${(washing / 22) * 100}%` }} /></span></div>}
      {/* flying food */}
      {flying && stage.current && <FlyingFood key={flying.id} food={flying.food} from={flying.from} to={stage.current.getBoundingClientRect()} />}
    </section>

    {/* action dock */}
    <nav aria-label={t("pet.actions")} className="grid grid-cols-5 gap-1 rounded-[28px] bg-white p-1.5 sm:gap-2 sm:p-2 shadow-[var(--kids-shadow)] sm:gap-3 sm:p-3">
      {actions.map((a) => <motion.button key={a.id} onClick={a.on} disabled={a.disabled} whileTap={{ scale: .9, y: 3 }} aria-pressed={a.active}
        className={`flex min-w-0 flex-col items-center gap-1 rounded-[18px] px-0.5 py-2 text-[10.5px] font-extrabold leading-tight transition-colors disabled:opacity-40 sm:rounded-[20px] sm:px-1 sm:text-sm ${a.active ? "bg-[var(--glow)] shadow-[inset_0_-4px_0_var(--glow-lip)]" : "bg-[#f4f7f2] hover:bg-[#eaf3ee]"}`}>
        <Sticker id={a.sticker} size={40} className="!size-8 sm:!size-10" /><span className="max-w-full break-words text-center">{t(a.label)}</span>
      </motion.button>)}
    </nav>

    {/* talk-back */}
    <div className="flex flex-wrap items-center gap-3 rounded-[28px] bg-[#efe9fb] p-3 shadow-[var(--kids-shadow)] sm:p-4">
      <motion.button disabled={sleeping || mic === "play"} onPointerDown={() => { if (mic === "idle" || mic === "denied") { setMic("rec"); talk.current?.start(); } }} onPointerUp={() => talk.current?.stop()} onPointerLeave={() => { if (mic === "rec") talk.current?.stop(); }}
        animate={mic === "rec" ? { scale: [1, 1.08, 1] } : { scale: 1 }} transition={{ duration: .8, repeat: mic === "rec" ? Infinity : 0 }}
        className={`btn-3d grid size-16 shrink-0 place-items-center rounded-full text-2xl ${mic === "rec" ? "btn-glow" : "btn-teal"} disabled:opacity-50`} aria-label={t("pet.talk.hold")}>
        <svg viewBox="0 0 24 24" className="size-7" fill="currentColor" aria-hidden="true"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2Z" /></svg>
      </motion.button>
      <div className="min-w-0 flex-1"><p className="font-display text-lg text-[var(--ink)]">{t("pet.talk.title")}</p><p className="text-sm text-[#5d5878]">{mic === "rec" ? t("pet.talk.rec") : mic === "play" ? t("pet.talk.play") : mic === "denied" ? t("pet.talk.denied") : t("pet.talk.hint")}</p></div>
    </div>

    {/* panels */}
    <AnimatePresence>
      {panel === "food" && <Drawer key="food" title={t("pet.pantry")} onClose={() => setPanel(null)}>
        {pantry.length ? <div className="flex flex-wrap gap-3">{pantry.map((f) => <motion.button key={f.id} onClick={(e) => feed(f.id, e.currentTarget)} whileTap={{ scale: .88 }} whileHover={{ y: -4 }} className="relative grid w-24 place-items-center rounded-[22px] bg-[#fff7e6] p-2 pt-3 shadow-sm"><Sticker id={f.id} size={58} /><span className="mt-1 text-xs font-bold">{t(`pet.item.${f.id}` as MessageKey)}</span><span className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-[var(--studio)] text-xs font-black text-white">{pet.inventory[f.id]}</span></motion.button>)}</div>
          : <p className="text-[var(--ink-soft)]">{t("pet.pantryEmpty")}</p>}
        <Link href="/child/rewards?tab=ami" className="btn-3d btn-glow mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm"><AmiCoin size={20} />{t("pet.buyFood")}</Link>
      </Drawer>}
      {panel === "wardrobe" && <Drawer key="wardrobe" title={t("pet.wardrobe")} onClose={() => setPanel(null)}>
        {pet.owned.length ? <div className="space-y-3">{(["head", "face", "neck"] as Slot[]).map((slot) => {
          const items = COSMETICS.filter((c) => c.slot === slot && pet.owned.includes(c.id));
          if (!items.length) return null;
          return <div key={slot}><p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-[var(--ink-soft)]">{t(`pet.slot.${slot}` as MessageKey)}</p><div className="flex flex-wrap gap-2">
            <button onClick={() => equipCosmetic(child.id, slot, null)} className={`grid size-16 place-items-center rounded-[18px] text-xs font-bold ${!pet.equipped[slot] ? "bg-[var(--glow)]" : "bg-[#f4f7f2]"}`}>{t("pet.none")}</button>
            {items.map((c) => <motion.button key={c.id} whileTap={{ scale: .9 }} onClick={() => { equipCosmetic(child.id, slot, c.id); voice.play("twirl"); say("pet.say.dressed"); }} aria-pressed={pet.equipped[slot] === c.id} className={`grid size-16 place-items-center rounded-[18px] ${pet.equipped[slot] === c.id ? "bg-[var(--glow)] shadow-[inset_0_-4px_0_var(--glow-lip)]" : "bg-[#f4f7f2]"}`}><Sticker id={c.id} size={46} alt={t(`pet.item.${c.id}` as MessageKey)} /></motion.button>)}
          </div></div>;
        })}</div> : <p className="text-[var(--ink-soft)]">{t("pet.wardrobeEmpty")}</p>}
        <Link href="/child/rewards?tab=ami" className="btn-3d btn-glow mt-4 inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm"><AmiCoin size={20} />{t("pet.buyClothes")}</Link>
      </Drawer>}
      {panel === "game" && <StarGame key="game" onDone={(score) => { setPanel(null); carePet(child.id, "play"); successChime(); setBurst((n) => n + 1); voice.play("dance"); say(score >= 8 ? "pet.say.gameGreat" : "pet.say.gameDone"); }} onClose={() => setPanel(null)} />}
    </AnimatePresence>
  </div>;
}

function Drawer({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { t } = useI18n();
  return <motion.section role="dialog" aria-label={title} className="fixed inset-x-2 bottom-24 z-40 mx-auto max-w-2xl rounded-[30px] bg-white p-5 shadow-[0_24px_60px_-20px_rgba(20,60,62,.55)]"
    initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 60, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 32 }}>
    <div className="mb-4 flex items-center justify-between"><h2 className="text-xl">{title}</h2><button onClick={onClose} aria-label={t("task.close")} className="grid size-10 place-items-center rounded-full bg-[#f4f7f2] text-xl">×</button></div>
    {children}
  </motion.section>;
}

function FlyingFood({ food, from, to }: { food: string; from: DOMRect; to: DOMRect }) {
  const x0 = from.left + from.width / 2, y0 = from.top + from.height / 2;
  const x1 = to.left + to.width / 2, y1 = to.top + to.height * .45;
  return <motion.span aria-hidden="true" className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2" style={{ left: 0, top: 0 }}
    initial={{ x: x0, y: y0, scale: 1, rotate: 0 }} animate={{ x: [x0, (x0 + x1) / 2, x1], y: [y0, Math.min(y0, y1) - 120, y1], scale: [1, 1.3, .3], rotate: [0, -20, 20] }} transition={{ duration: .75, ease: "easeInOut" }}>
    <Sticker id={food} size={64} />
  </motion.span>;
}
