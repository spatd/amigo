"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { AmiCoin } from "@/components/coins/ami-coin";
import { Sticker, TASK_STICKERS } from "@/components/stickers/sticker";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { newId, resolveClaim, updateDemoFamily } from "@/lib/demo/family-store";
import { UNITS } from "@/lib/tasks/catalog";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const field = "min-h-12 w-full rounded-2xl border-2 border-[#e3e5dc] bg-white px-4 font-semibold outline-none focus:border-[var(--teal)]";
const clampCoins = (n: number) => Math.max(1, Math.min(200, Math.round(n) || 1));

function Stepper({ value, onChange, label }: { value: number; onChange: (n: number) => void; label: string }) {
  return <div className="inline-flex items-center gap-1 rounded-full bg-[#fff4d6] p-1" role="group" aria-label={label}>
    <button type="button" onClick={() => onChange(clampCoins(value - 5))} className="grid size-8 place-items-center rounded-full bg-white font-black shadow-sm active:scale-90" aria-label="−5">−</button>
    <span className="inline-flex min-w-12 items-center justify-center gap-1 font-extrabold tabular-nums text-[#6d5216]"><AmiCoin size={18} />{value}</span>
    <button type="button" onClick={() => onChange(clampCoins(value + 5))} className="grid size-8 place-items-center rounded-full bg-white font-black shadow-sm active:scale-90" aria-label="+5">+</button>
  </div>;
}

export default function ParentTasksPage() {
  const { t } = useI18n();
  const { family } = useDemoFamily();
  const [sticker, setSticker] = useState(TASK_STICKERS[0]);
  const [title, setTitle] = useState("");
  const [coins, setCoins] = useState(40);
  const waiting = (family.claims ?? []).filter((c) => c.status === "waiting");
  const custom = family.customTasks ?? [];
  const nameOf = (id: string) => family.children.find((c) => c.id === id)?.name ?? "";

  function add(e: FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    updateDemoFamily((f) => ({ ...f, customTasks: [...(f.customTasks ?? []), { id: newId(), title: title.trim(), sticker, coins: clampCoins(coins), createdAt: new Date().toISOString() }] }));
    setTitle("");
  }
  const setCustomCoins = (id: string, n: number) => updateDemoFamily((f) => ({ ...f, customTasks: (f.customTasks ?? []).map((x) => (x.id === id ? { ...x, coins: n } : x)) }));
  const remove = (id: string) => updateDemoFamily((f) => ({ ...f, customTasks: (f.customTasks ?? []).filter((x) => x.id !== id) }));
  const setLesson = (id: string, n: number | null) => updateDemoFamily((f) => { const next = { ...(f.taskCoins ?? {}) }; if (n === null) delete next[id]; else next[id] = n; return { ...f, taskCoins: next }; });

  return <div>
    <h1 className="text-3xl md:text-4xl">{t("ptask.title")}</h1>
    <p className="mt-2 max-w-2xl text-[#617574]">{t("ptask.lead")}</p>
    <p className="mt-3 max-w-2xl rounded-2xl bg-[#fff4cf] p-3 text-sm font-semibold text-[#6d5216]"><Sticker id="bulb" size={22} className="mr-1.5 align-middle" />{t("ptask.tip")}</p>

    {/* claims to confirm */}
    <Card className={`mt-6 ${waiting.length ? "border-[#f0dfa6] bg-[#fffaf0]" : ""}`}>
      <h2 className="text-lg">{t("ptask.pending")}</h2>
      {waiting.length === 0 ? <p className="mt-2 text-sm text-[#718078]">{t("ptask.noPending")}</p> :
        <ul className="mt-3 space-y-2"><AnimatePresence initial={false}>{waiting.map((c) => <motion.li key={c.id} layout exit={{ opacity: 0, x: 20 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm">
          <Sticker id={c.sticker} size={44} />
          <div className="min-w-0 flex-1"><p className="font-bold">{c.title}</p><p className="text-xs text-[#87928b]">{nameOf(c.childId)}</p></div>
          <button onClick={() => resolveClaim(c.id, "approved")} className="btn-3d btn-teal inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm"><AmiCoin size={18} />{t("ptask.approve", { n: c.coins })}</button>
          <button onClick={() => resolveClaim(c.id, "rejected")} className="chip-3d rounded-full border-2 border-[var(--line)] bg-white px-4 py-2 text-sm font-bold">{t("ptask.reject")}</button>
        </motion.li>)}</AnimatePresence></ul>}
    </Card>

    {/* own tasks */}
    <Card className="mt-6">
      <h2 className="text-lg">{t("ptask.mine")}</h2>
      <p className="text-sm text-[#718078]">{t("ptask.mineLead")}</p>
      <form onSubmit={add} className="mt-4 space-y-4 rounded-[22px] bg-[#f7f8f3] p-4">
        <div><p className="text-sm font-bold text-[#4c6560]">{t("ptask.icon")}</p><div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("ptask.icon")}>{TASK_STICKERS.map((s) => <button type="button" key={s} role="radio" aria-checked={sticker === s} onClick={() => setSticker(s)} className={`grid size-14 place-items-center rounded-2xl transition-transform active:scale-90 ${sticker === s ? "bg-[var(--glow)] shadow-[inset_0_-3px_0_var(--glow-lip)]" : "bg-white hover:bg-[#ecebe2]"}`}><Sticker id={s} size={42} /></button>)}</div></div>
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="block text-sm font-bold text-[#4c6560]">{t("ptask.name")}<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={60} placeholder={t("ptask.namePh")} className={`mt-2 ${field}`} /></label>
          <div className="text-sm font-bold text-[#4c6560]"><p className="mb-2">{t("ptask.coins")}</p><Stepper value={coins} onChange={setCoins} label={t("ptask.coins")} /></div>
        </div>
        <button className="btn-3d btn-teal rounded-full px-6 py-3">{t("ptask.save")}</button>
      </form>
      {custom.length === 0 ? <p className="mt-4 text-sm text-[#718078]">{t("ptask.none")}</p> :
        <ul className="mt-4 grid gap-3 sm:grid-cols-2"><AnimatePresence initial={false}>{custom.map((c) => <motion.li key={c.id} layout initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} className="flex flex-wrap items-center gap-3 rounded-[20px] border border-[var(--line)] bg-white p-3 sm:flex-nowrap">
          <Sticker id={c.sticker} size={48} />
          <p className="min-w-0 flex-1 truncate font-bold">{c.title}</p>
          <Stepper value={c.coins} onChange={(n) => setCustomCoins(c.id, n)} label={t("ptask.coins")} />
          <button onClick={() => remove(c.id)} aria-label={`${t("ptask.delete")}: ${c.title}`} className="grid size-9 place-items-center rounded-full bg-[#fbeceb] text-[#a94f3c] active:scale-90">✕</button>
        </motion.li>)}</AnimatePresence></ul>}
    </Card>

    {/* built-in lessons */}
    <Card className="mt-6">
      <h2 className="text-lg">{t("ptask.lessons")}</h2>
      <p className="text-sm text-[#718078]">{t("ptask.lessonsLead")}</p>
      <div className="mt-4 space-y-5">{UNITS.map((u) => <div key={u.id}>
        <p className="mb-2 flex items-center gap-2 text-sm font-extrabold text-[var(--ink-soft)]"><Sticker id={`unit-${u.id}`} size={26} />{t(`unit.${u.id}` as MessageKey)}</p>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{u.tasks.map((task) => {
          const custom = family.taskCoins?.[task.id];
          const value = custom ?? task.coins;
          return <li key={task.id} className="flex flex-wrap items-center gap-3 rounded-[18px] bg-[#f7f8f3] p-2.5 sm:flex-nowrap">
            <Sticker id={task.id} size={40} />
            <p className="min-w-0 flex-1 text-sm font-bold leading-snug">{t(`task.${task.id}` as MessageKey)}<span className="block text-xs font-semibold text-[#87928b]">{t("ptask.perDay")}{custom !== undefined && <> · <button onClick={() => setLesson(task.id, null)} className="underline">{t("ptask.reset")} ({task.coins})</button></>}</span></p>
            <Stepper value={value} onChange={(n) => setLesson(task.id, n)} label={t("ptask.coins")} />
          </li>;
        })}</ul>
      </div>)}</div>
    </Card>
  </div>;
}
