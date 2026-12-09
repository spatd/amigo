"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { Celebration } from "@/components/ami/celebration";
import { AmiCoin } from "@/components/coins/ami-coin";
import { CountUp } from "@/components/ui/count-up";
import { Sticker } from "@/components/stickers/sticker";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { coinClink, coinShower, pop, successChime } from "@/lib/sfx";
import { buyCosmetic, buyFood, equipCosmetic, requestReward, type FamilyReward } from "@/lib/demo/family-store";
import { COSMETICS, FOODS, type Cosmetic } from "@/lib/pet/catalog";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const STATUS_STYLE = { waiting: "bg-[#fff4cf] text-[#6d5216]", given: "bg-[var(--mint-wash)] text-[#2f6b55]", declined: "bg-[#f2f0ea] text-[#6b6b60]" } as const;
type Tab = "ami" | "real";

export default function ChildRewardsPage() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  const [tab, setTab] = useState<Tab>("ami");
  const [sent, setSent] = useState<string | null>(null);
  const [burst, setBurst] = useState(0);
  const [tryOn, setTryOn] = useState<Cosmetic | null>(null);
  const [bought, setBought] = useState<string | null>(null);
  const voice = useAmiVoice();

  useEffect(() => { const q = new URLSearchParams(window.location.search).get("tab"); if (q === "real" || q === "ami") setTab(q); }, []);

  if (!ready) return <div className="animate-pulse rounded-3xl bg-white p-10" />;
  if (!child) return <div className="rounded-[30px] bg-[var(--mint-wash)] p-8 text-center"><AmiMascot size="small" className="mx-auto w-24" mood="curious" /><p className="mt-4 font-bold">{t("crew.connect")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-4 inline-flex min-h-11 items-center rounded-full px-5">{t("road.connectCta")}</Link></div>;

  const pet = child.pet;
  const owned = pet?.owned ?? [];
  const equipped = pet?.equipped ?? {};
  const outfit = { ...equipped, ...(tryOn ? { [tryOn.slot]: tryOn.id } : {}) };
  const rewards = [...(family.rewards ?? [])].sort((a, b) => a.cost - b.cost);
  const mine = (family.requests ?? []).filter((r) => r.childId === child.id).slice(0, 8);
  const flash = (id: string) => { setBought(id); window.setTimeout(() => setBought((b) => (b === id ? null : b)), 1800); };

  function ask(reward: FamilyReward) {
    if (!child) return;
    if (requestReward(child.id, reward)) {
      setSent(reward.id); coinShower(4); setBurst((b) => b + 1); voice.play("dance"); voice.say(t("shop.asked"));
      window.setTimeout(() => setSent(null), 3500);
    }
  }
  function getFood(id: string) { if (child && buyFood(child.id, id)) { flash(id); coinClink(); pop(); voice.play("nod"); setBurst((b) => b + 1); } }
  function getCosmetic(c: Cosmetic) {
    if (!child) return;
    if (owned.includes(c.id)) { equipCosmetic(child.id, c.slot, equipped[c.slot] === c.id ? null : c.id); voice.play("twirl"); return; }
    if (buyCosmetic(child.id, c.id)) { flash(c.id); coinShower(2); successChime(); setTryOn(null); voice.play("cheer"); voice.say(t("pet.say.dressed")); setBurst((b) => b + 1); }
  }

  return <div className="pb-4">
    {/* hero: the coin jar and balance */}
    <section className="grain relative overflow-hidden rounded-[34px] bg-[linear-gradient(135deg,#fff3d1,#ffe3b0)] px-6 py-6 sm:px-8">
      <div className="relative z-10 flex flex-wrap items-center gap-5">
        <motion.div animate={reduce ? undefined : { y: [0, -8, 0], rotate: [-2, 2, -2] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}><Sticker id="coin-jar" size={120} className="!size-20 sm:!size-[120px]" /></motion.div>
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl sm:text-4xl">{t("shop.title")}</h1>
          <p className="mt-1 max-w-md text-[#756747]">{t("shop.lead2")}</p>
          <div className="mt-4 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full bg-white py-2 pl-2 pr-4 text-xl font-extrabold sm:gap-3 sm:pr-5 sm:text-2xl text-[#554728] shadow-sm"><AmiCoin size={40} spin /><span className="text-sm font-bold text-[#8a7546]">{t("shop.balance")}</span><CountUp to={child.coins} /> <span className="text-sm">{t("coin.name")}</span></div>
        </div>
      </div>
      <Celebration burst={burst} />
    </section>

    {/* tabs */}
    <div role="tablist" aria-label={t("shop.title")} className="relative mt-6 grid grid-cols-2 gap-1 rounded-full bg-white p-1.5 shadow-[var(--kids-shadow)] sm:w-fit sm:min-w-[440px]">
      {(["ami", "real"] as Tab[]).map((id) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="relative z-10 flex min-h-12 items-center justify-center gap-2 rounded-full px-4 text-sm font-extrabold">
        {tab === id && <motion.span layoutId="shop-tab" className="absolute inset-0 -z-10 rounded-full bg-[var(--glow)] shadow-[inset_0_-3px_0_var(--glow-lip)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
        <Sticker id={id === "ami" ? "party-hat" : "gift"} size={26} />{t(id === "ami" ? "shop.tab.ami" : "shop.tab.real")}
      </button>)}
    </div>

    <AnimatePresence mode="wait">
      {tab === "ami" ? <motion.div key="ami" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }} className="mt-6 grid gap-6 lg:grid-cols-[320px_1fr]">
        {/* fitting room */}
        <aside className="studio relative h-[360px] overflow-hidden rounded-[30px] lg:sticky lg:top-4">
          <p className="absolute inset-x-0 top-4 z-10 text-center text-sm font-extrabold text-white/90">{tryOn ? t("shop.tryOn", { item: t(`pet.item.${tryOn.id}` as MessageKey) }) : t("shop.fitting")}</p>
          <div className="absolute inset-0 pt-6"><AmiMascot size="large" className="!h-full !w-full" outfit={outfit} cue={voice.cue} talking={voice.talking} utterance={voice.utterance} headroom={.5} shadowColor="#1d625f" /></div>
        </aside>
        <div className="space-y-7">
          <section><h2 className="text-xl">{t("shop.food")}</h2><p className="text-sm text-[var(--ink-soft)]">{t("shop.foodLead")}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">{FOODS.map((f, i) => {
              const enough = child.coins >= f.cost;
              return <motion.article key={f.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} className="relative flex flex-col items-center rounded-[24px] bg-white p-3 text-center shadow-[var(--kids-shadow)]">
                <motion.div animate={bought === f.id ? { scale: [1, 1.25, 1], rotate: [0, -10, 10, 0] } : undefined}><Sticker id={f.id} size={72} /></motion.div>
                <p className="mt-1 font-bold">{t(`pet.item.${f.id}` as MessageKey)}</p>
                <p className="text-xs font-bold text-[var(--ink-soft)]">{t("shop.inPantry", { n: pet?.inventory[f.id] ?? 0 })}</p>
                <button disabled={!enough} onClick={() => getFood(f.id)} className={`mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full text-sm font-extrabold ${enough ? "btn-3d btn-glow" : "bg-[#f2f2ec] text-[#849089]"}`}><AmiCoin size={18} />{f.cost}</button>
              </motion.article>;
            })}</div>
          </section>
          <section><h2 className="text-xl">{t("shop.clothes")}</h2><p className="text-sm text-[var(--ink-soft)]">{t("shop.clothesLead")}</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">{COSMETICS.map((c, i) => {
              const has = owned.includes(c.id);
              const on = equipped[c.slot] === c.id;
              const enough = child.coins >= c.cost;
              return <motion.article key={c.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .03 }} onMouseEnter={() => !has && setTryOn(c)} onMouseLeave={() => setTryOn((x) => (x?.id === c.id ? null : x))}
                className={`relative flex flex-col items-center rounded-[24px] p-3 text-center shadow-[var(--kids-shadow)] ${on ? "bg-[#fff4cf] ring-2 ring-[var(--glow-lip)]" : "bg-white"}`}>
                <button onClick={() => setTryOn(tryOn?.id === c.id ? null : c)} aria-label={t("shop.tryOn", { item: t(`pet.item.${c.id}` as MessageKey) })}><motion.div animate={bought === c.id ? { scale: [1, 1.3, 1], rotate: [0, 12, -12, 0] } : undefined}><Sticker id={c.id} size={68} /></motion.div></button>
                <p className="mt-1 text-sm font-bold">{t(`pet.item.${c.id}` as MessageKey)}</p>
                <button disabled={!has && !enough} onClick={() => getCosmetic(c)} className={`mt-2 inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-full text-sm font-extrabold ${has ? (on ? "bg-[var(--mint-wash)] text-[#2f6b55]" : "btn-3d btn-teal") : enough ? "btn-3d btn-glow" : "bg-[#f2f2ec] text-[#849089]"}`}>
                  {has ? (on ? `✓ ${t("shop.wearing")}` : t("shop.wear")) : <><AmiCoin size={18} />{c.cost}</>}
                </button>
              </motion.article>;
            })}</div>
          </section>
        </div>
      </motion.div>
      : <motion.div key="real" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }} className="mt-6">
        <p className="mb-4 max-w-2xl rounded-[20px] bg-[#fbe7df] p-4 text-sm font-semibold text-[#7a5a50]">{t("shop.realLead")}</p>
        {rewards.length === 0 ? <p className="rounded-[24px] bg-white p-6 text-center font-bold text-[var(--ink-soft)]">{t("shop.empty")}</p> :
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{rewards.map((reward, i) => {
            const enough = child.coins >= reward.cost;
            const pct = Math.min(100, (child.coins / reward.cost) * 100);
            return <motion.article key={reward.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06, ease: [.23, 1, .32, 1] }} className="kids-surface overflow-hidden rounded-[28px] border border-white/70 bg-white p-3">
              <div className="grid min-h-36 place-items-center rounded-[22px] bg-[linear-gradient(140deg,#fff4d8,#fde2b3)]"><motion.div whileHover={{ scale: 1.08, rotate: -4 }}><Sticker id={reward.sticker ?? "gift"} size={104} motion="float" /></motion.div></div>
              <div className="p-3">
                <h2 className="min-h-12 text-lg">{reward.title}</h2>
                <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#fff4d6] px-3 py-1.5 text-sm font-extrabold text-[#705d34]"><AmiCoin size={20} />{reward.cost} {t("coin.name")}</p>
                {!enough && <div className="mt-3"><div className="progress-track h-2.5"><motion.div className="progress-fill" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: .8, ease: [.2, .8, .3, 1] }} /></div><p className="mt-1 text-xs font-bold text-[#8a7a56]">{t("shop.saving")} · {t("shop.need", { n: reward.cost - child.coins })}</p></div>}
                <button disabled={!enough} onClick={() => ask(reward)} className={`mt-4 min-h-12 w-full rounded-full text-sm font-extrabold disabled:cursor-not-allowed ${enough ? "btn-3d btn-teal" : "bg-[#f2f2ec] text-[#849089]"}`}>{enough ? t("shop.buy") : t("shop.need", { n: reward.cost - child.coins })}</button>
                <AnimatePresence>{sent === reward.id && <motion.p role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-center text-sm font-bold text-[#2f6b55]">{t("shop.asked")}</motion.p>}</AnimatePresence>
              </div>
            </motion.article>;
          })}</div>}
        {mine.length > 0 && <section className="mt-8"><h2 className="text-xl">{t("shop.mine")}</h2><ul className="mt-3 space-y-2">{mine.map((r) => <motion.li key={r.id} layout className="flex items-center gap-3 rounded-[20px] bg-white p-3 shadow-sm"><Sticker id={r.sticker ?? "gift"} size={36} /><span className="flex-1 font-bold">{r.title}</span><span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#6d5216]"><AmiCoin size={18} />{r.cost}</span><span className={`rounded-full px-3 py-1 text-xs font-extrabold ${STATUS_STYLE[r.status]}`}>{t(`shop.status.${r.status}`)}</span></motion.li>)}</ul></section>}
      </motion.div>}
    </AnimatePresence>
  </div>;
}
