"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { AmiCoin } from "@/components/coins/ami-coin";
import { REWARD_STICKERS, Sticker } from "@/components/stickers/sticker";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { newId, resolveRequest, updateDemoFamily, type FamilyReward } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";

const field = "min-h-12 w-full rounded-2xl border-2 border-[#e3e5dc] bg-white px-4 font-semibold outline-none focus:border-[var(--teal)]";

type Draft = { title: string; emoji: string; sticker: string; cost: number };

function RewardForm({ initial, onSave, onCancel }: { initial?: FamilyReward; onSave: (r: Draft) => void; onCancel?: () => void }) {
  const { t } = useI18n();
  const [sticker, setSticker] = useState(initial?.sticker ?? REWARD_STICKERS[0]);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [cost, setCost] = useState(String(initial?.cost ?? 300));
  function submit(e: FormEvent) {
    e.preventDefault();
    const n = Math.max(1, Math.min(9999, Math.round(Number(cost) || 0)));
    if (!title.trim()) return;
    onSave({ title: title.trim(), emoji: initial?.emoji ?? "🎁", sticker, cost: n });
    if (!initial) { setTitle(""); setCost("300"); }
  }
  return <form onSubmit={submit} className="space-y-4">
    <div><p className="text-sm font-bold text-[#4c6560]">{t("prew.icon")}</p><div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label={t("prew.icon")}>{REWARD_STICKERS.map((e) => <button type="button" key={e} role="radio" aria-checked={sticker === e} onClick={() => setSticker(e)} className={`grid size-14 place-items-center rounded-2xl transition-transform active:scale-90 ${sticker === e ? "bg-[var(--glow)] shadow-[inset_0_-3px_0_var(--glow-lip)]" : "bg-[#f4f4ee] hover:bg-[#ecebe2]"}`}><Sticker id={e} size={44} /></button>)}</div></div>
    <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
      <label className="block text-sm font-bold text-[#4c6560]">{t("prew.name")}<input value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={60} placeholder={t("prew.namePh")} className={`mt-2 ${field}`} /></label>
      <label className="block text-sm font-bold text-[#4c6560]">{t("prew.cost")}<span className="relative mt-2 block"><span className="absolute left-3 top-1/2 -translate-y-1/2"><AmiCoin size={22} /></span><input value={cost} onChange={(e) => setCost(e.target.value.replace(/\D/g, ""))} inputMode="numeric" required className={`${field} pl-11 tabular-nums`} /></span></label>
    </div>
    <div className="flex gap-2"><button className="btn-3d btn-teal rounded-full px-6 py-3">{initial ? t("prew.update") : t("prew.save")}</button>{onCancel && <button type="button" onClick={onCancel} className="chip-3d rounded-full border-2 border-[var(--line)] bg-white px-5 py-3 font-bold">{t("prew.cancel")}</button>}</div>
  </form>;
}

export default function RewardsPage() {
  const { t } = useI18n();
  const { family } = useDemoFamily();
  const [editing, setEditing] = useState<string | null>(null);
  const [added, setAdded] = useState(0);
  const rewards = [...(family.rewards ?? [])].sort((a, b) => a.cost - b.cost);
  const waiting = (family.requests ?? []).filter((r) => r.status === "waiting");

  const add = (r: Draft) => { updateDemoFamily((f) => ({ ...f, rewards: [...(f.rewards ?? []), { ...r, id: newId(), createdAt: new Date().toISOString() }] })); setAdded((n) => n + 1); };
  const save = (id: string, r: Draft) => { updateDemoFamily((f) => ({ ...f, rewards: (f.rewards ?? []).map((x) => x.id === id ? { ...x, ...r } : x) })); setEditing(null); };
  const remove = (id: string) => updateDemoFamily((f) => ({ ...f, rewards: (f.rewards ?? []).filter((x) => x.id !== id) }));

  return <div>
    <div className="grid items-center gap-4 md:grid-cols-[1fr_220px]">
      <div><h1 className="text-3xl md:text-4xl">{t("prew.title")}</h1><p className="mt-2 max-w-xl text-[#617574]">{t("prew.lead")}</p><p className="mt-3 max-w-xl rounded-2xl bg-[#fff4cf] p-3 text-sm font-semibold text-[#6d5216]"><Sticker id="bulb" size={22} className="mr-1.5 align-middle" />{t("prew.tip")}</p></div>
      <motion.div key={added} initial={{ scale: .8, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 12 }} className="grid h-44 place-items-center"><Sticker id="gift" size={150} /></motion.div>
    </div>

    {waiting.length > 0 && <Card className="mt-6 border-[#f0dfa6] bg-[#fffaf0]"><h2 className="text-lg">{t("track.requests")}</h2><ul className="mt-3 space-y-2"><AnimatePresence initial={false}>{waiting.map((r) => <motion.li key={r.id} layout exit={{ opacity: 0, x: 20 }} className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-3 shadow-sm"><Sticker id={r.sticker ?? "gift"} size={36} /><div className="min-w-0 flex-1"><p className="font-bold">{r.title}</p><p className="text-xs text-[#87928b]">{family.children.find((k) => k.id === r.childId)?.name}</p></div><span className="inline-flex items-center gap-1 font-extrabold text-[#6d5216]"><AmiCoin size={18} />{r.cost}</span><button onClick={() => resolveRequest(r.id, "given")} className="btn-3d btn-teal rounded-full px-4 py-2 text-sm">{t("track.give")}</button><button onClick={() => resolveRequest(r.id, "declined")} className="chip-3d rounded-full border-2 border-[var(--line)] bg-white px-4 py-2 text-sm font-bold">{t("track.decline")}</button></motion.li>)}</AnimatePresence></ul></Card>}

    <Card className="mt-6"><h2 className="text-lg">{t("prew.add")}</h2><div className="mt-4"><RewardForm onSave={add} /></div></Card>

    <h2 className="mt-8 text-xl">{t("prew.list")}</h2>
    {rewards.length === 0 ? <p className="mt-3 rounded-2xl bg-white p-5 text-[#718078]">{t("prew.none")}</p> :
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        <AnimatePresence initial={false}>
          {rewards.map((r) => <motion.li key={r.id} layout initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: .9 }} transition={{ duration: .25, ease: [.23, 1, .32, 1] }} className="rounded-[22px] border border-[var(--line)] bg-white p-4 shadow-sm">
            {editing === r.id ? <RewardForm initial={r} onSave={(v) => save(r.id, v)} onCancel={() => setEditing(null)} /> :
              <div className="flex items-center gap-3"><span className="grid size-16 place-items-center rounded-[18px] bg-[#fff4d8] text-3xl"><Sticker id={r.sticker ?? "gift"} size={52} /></span><div className="min-w-0 flex-1"><p className="truncate text-lg font-bold">{r.title}</p><p className="inline-flex items-center gap-1 text-sm font-extrabold text-[#6d5216]"><AmiCoin size={18} />{r.cost} {t("coin.name")}</p></div><button onClick={() => setEditing(r.id)} className="chip-3d rounded-full border-2 border-[var(--line)] bg-white px-3 py-1.5 text-sm font-bold">{t("prew.edit")}</button><button onClick={() => remove(r.id)} aria-label={`${t("prew.delete")}: ${r.title}`} className="grid size-9 place-items-center rounded-full bg-[#fbeceb] text-[#a94f3c] active:scale-90">✕</button></div>}
          </motion.li>)}
        </AnimatePresence>
      </ul>}
  </div>;
}
