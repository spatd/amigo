"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { AmiCoin } from "@/components/coins/ami-coin";
import { ActivityFeed } from "@/components/parent/activity-feed";
import { useParent } from "@/components/parent/use-parent";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { Sticker } from "@/components/stickers/sticker";
import { makeConnectionCode, newId, resolveClaim, resolveRequest, todayKey, updateDemoFamily, type DemoChild } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";

const daysAgo = (n: number) => { const d = new Date(); d.setDate(d.getDate() - n); return todayKey(d); };

export default function ParentPage() {
  const { t } = useI18n();
  const { parent } = useParent();
  const { family, ready } = useDemoFamily();
  const [showAdd, setShowAdd] = useState(false);
  const [childName, setChildName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const child = useMemo(() => family.children.find((item) => item.id === (selectedId ?? family.activeChildId)) ?? family.children[0], [family.children, family.activeChildId, selectedId]);
  const rise = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * .05, duration: .4, ease: [.23, 1, .32, 1] as const } });

  const stats = useMemo(() => {
    if (!child) return { today: 0, week: 0 };
    const week = new Set(Array.from({ length: 7 }, (_, i) => daysAgo(i)));
    const days = Object.entries(child.taskDays ?? {}).filter(([id]) => !id.startsWith("unit-")).flatMap(([, d]) => d);
    return { today: days.filter((d) => d === todayKey()).length, week: days.filter((d) => week.has(d)).length };
  }, [child]);
  const events = (family.activity ?? []).filter((e) => !child || e.childId === child.id);
  const waiting = (family.requests ?? []).filter((r) => r.status === "waiting");
  const claims = (family.claims ?? []).filter((r) => r.status === "waiting");

  function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = childName.trim();
    if (!name) return;
    const id = newId();
    const next: DemoChild = { id, name, connectionCode: "", connected: false, createdAt: new Date().toISOString(), completedAdventureIds: [], coins: 0, redeemedRewardIds: [], taskDays: {} };
    updateDemoFamily((current) => ({ ...current, children: [...current.children, next], activeChildId: id }));
    setSelectedId(id); setChildName(""); setShowAdd(false);
    setNotice(t("pov.created", { name }));
  }
  function generateCode() {
    if (!child) return;
    updateDemoFamily((current) => ({ ...current, children: current.children.map((item) => item.id === child.id ? { ...item, connectionCode: makeConnectionCode(current.children) } : item) }));
    setNotice(t("pov.codeCreated", { name: child.name }));
  }

  return <div>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><Badge>{t("pov.badge")}</Badge><h1 className="mt-4 text-3xl md:text-4xl">{t("pov.welcome", { name: parent?.name ?? "" })} <Sticker id="sun" size={40} motion="float" className="align-middle" /></h1><p className="mt-2 text-[#617574]">{t("pov.lead")}</p></div><button onClick={() => setShowAdd((open) => !open)} className="btn-3d btn-teal min-h-12 rounded-full px-5 text-sm">＋ {t("pov.add")}</button></div>
    <AnimatePresence>{notice && <motion.p role="status" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 rounded-2xl bg-[var(--mint-wash)] px-4 py-3 text-sm text-[#41685e]">{notice}</motion.p>}</AnimatePresence>
    <AnimatePresence>{showAdd && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: .25, ease: [.23, 1, .32, 1] }} className="overflow-hidden"><Card className="mt-6 max-w-xl"><div className="flex items-start justify-between"><div><p className="text-sm font-bold text-[#6a897e]">{t("pov.newEyebrow")}</p><h2 className="mt-1 text-xl">{t("pov.newTitle")}</h2></div><button aria-label={t("pov.closeForm")} onClick={() => setShowAdd(false)} className="grid size-10 place-items-center rounded-full bg-[#f2f0e7] text-xl active:scale-95">×</button></div><form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={createProfile}><label className="sr-only" htmlFor="child-name">{t("pov.nameLabel")}</label><input id="child-name" value={childName} onChange={(event) => setChildName(event.target.value)} required maxLength={50} placeholder={t("pov.namePh")} className="min-h-12 flex-1 rounded-2xl border border-[#e3e5dc] bg-white px-4 outline-none focus:border-[var(--teal)]" /><button className="btn-3d btn-glow min-h-12 rounded-full px-5">{t("pov.create")}</button></form><p className="mt-3 text-xs text-[#85918a]">{t("pov.formNote")}</p></Card></motion.div>}</AnimatePresence>

    {!ready ? <Card className="mt-8 animate-pulse"><div className="h-5 w-40 rounded bg-[#edf0e9]" /><div className="mt-4 h-16 rounded bg-[#edf0e9]" /></Card> : !child ? <section className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><Card className="flex flex-col items-start bg-[var(--mint-wash)] p-7 sm:p-9"><span className="grid size-14 place-items-center rounded-[18px] bg-white"><Sticker id="sprout" size={44} /></span><p className="mt-5 text-sm font-bold text-[#5e8074]">{t("pov.firstEyebrow")}</p><h2 className="mt-1 max-w-lg text-2xl">{t("pov.firstTitle")}</h2><p className="mt-3 max-w-lg leading-7 text-[#57736a]">{t("pov.firstLead")}</p><button onClick={() => setShowAdd(true)} className="btn-3d btn-teal mt-6 min-h-12 rounded-full px-5">＋ {t("pov.firstCta")}</button></Card><Card className="p-7"><h2 className="text-lg">{t("pov.howTitle")}</h2><ol className="mt-5 space-y-4">{([["1", "pov.how1", "pov.how1b"], ["2", "pov.how2", "pov.how2b"], ["3", "pov.how3", "pov.how3b"]] as const).map(([n, title, body]) => <li key={n} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff0ca] text-sm font-bold">{n}</span><div><p className="font-semibold">{t(title)}</p><p className="mt-0.5 text-sm text-[#718078]">{t(body)}</p></div></li>)}</ol><p className="mt-5 rounded-xl bg-[#f7f5ee] p-3 text-xs leading-5 text-[#78837c]">{t("pov.howNote")}</p></Card></section> : <>
      {family.children.length > 1 && <label className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold">{t("pov.childSpace")}<select value={child.id} onChange={(event) => setSelectedId(event.target.value)} className="rounded-full border-0 bg-[#f3f3eb] px-3 py-2">{family.children.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}

      {/* tracking: what the child did */}
      <h2 className="mt-8 text-2xl">{t("track.title", { name: child.name })}</h2>
      <section className="mt-4 grid gap-4 sm:grid-cols-3">
        <motion.div {...rise(0)}><Card className="h-full bg-[var(--mint-wash)]"><p className="text-sm font-bold text-[#52746e]">{t("track.today")}</p><p className="mt-2 font-display text-4xl"><CountUp to={stats.today} /></p></Card></motion.div>
        <motion.div {...rise(1)}><Card className="h-full bg-[var(--lilac-wash)]"><p className="text-sm font-bold text-[#5f5486]">{t("track.week")}</p><p className="mt-2 font-display text-4xl"><CountUp to={stats.week} /></p></Card></motion.div>
        <motion.div {...rise(2)}><Card className="h-full bg-[#fff4cf]"><p className="text-sm font-bold text-[#7d6940]">{t("track.balance")}</p><p className="mt-2 flex items-center gap-2 font-display text-4xl"><AmiCoin size={40} spin /><CountUp to={child.coins} /></p></Card></motion.div>
      </section>

      <section className="mt-5 grid gap-5 lg:grid-cols-[1.2fr_.8fr]">
        <Card><div className="flex items-center justify-between"><h3 className="text-lg">{t("track.feed")}</h3><Link href="/parent/achievements" className="text-sm font-bold text-[var(--teal)]">{t("track.history")} →</Link></div><div className="mt-4">{events.length ? <ActivityFeed events={events} kids={family.children} limit={8} /> : <p className="rounded-2xl bg-[#f7f6f0] p-4 text-sm text-[#718078]">{t("track.empty", { name: child.name })}</p>}</div></Card>
        <div className="space-y-5">
          {claims.length > 0 && <Card className="border-[#f0dfa6] bg-[#fffaf0]"><h3 className="text-lg">{t("ptask.pending")}</h3>
            <ul className="mt-3 space-y-2"><AnimatePresence initial={false}>{claims.map((c) => <motion.li key={c.id} layout exit={{ opacity: 0, x: 20 }} className="rounded-2xl bg-white p-3 shadow-sm"><div className="flex items-center gap-3"><Sticker id={c.sticker} size={36} /><div className="flex-1"><p className="font-bold">{c.title}</p><p className="text-xs text-[#87928b]">{family.children.find((k) => k.id === c.childId)?.name}</p></div></div><div className="mt-3 flex gap-2"><button onClick={() => resolveClaim(c.id, "approved")} className="btn-3d btn-teal flex-1 rounded-full py-2 text-sm">{t("ptask.approve", { n: c.coins })}</button><button onClick={() => resolveClaim(c.id, "rejected")} className="chip-3d flex-1 rounded-full border-2 border-[var(--line)] bg-white py-2 text-sm font-bold">{t("ptask.reject")}</button></div></motion.li>)}</AnimatePresence></ul>
            <Link href="/parent/tasks" className="mt-4 inline-block text-sm font-bold text-[var(--teal)]">{t("pnav.tasks")} →</Link></Card>}
          <Card className={waiting.length ? "border-[#f0dfa6] bg-[#fffaf0]" : ""}><h3 className="text-lg">{t("track.requests")}</h3>
            {waiting.length ? <ul className="mt-3 space-y-2"><AnimatePresence initial={false}>{waiting.map((r) => <motion.li key={r.id} layout exit={{ opacity: 0, x: 20 }} className="rounded-2xl bg-white p-3 shadow-sm"><div className="flex items-center gap-3"><Sticker id={r.sticker ?? "gift"} size={36} /><div className="flex-1"><p className="font-bold">{r.title}</p><p className="text-xs text-[#87928b]">{family.children.find((k) => k.id === r.childId)?.name}</p></div><span className="inline-flex items-center gap-1 text-sm font-extrabold text-[#6d5216]"><AmiCoin size={18} />{r.cost}</span></div><div className="mt-3 flex gap-2"><button onClick={() => resolveRequest(r.id, "given")} className="btn-3d btn-teal flex-1 rounded-full py-2 text-sm">{t("track.give")}</button><button onClick={() => resolveRequest(r.id, "declined")} className="chip-3d flex-1 rounded-full border-2 border-[var(--line)] bg-white py-2 text-sm font-bold">{t("track.decline")}</button></div></motion.li>)}</AnimatePresence></ul> : <p className="mt-2 text-sm text-[#718078]">{t("track.noRequests")}</p>}
            <Link href="/parent/rewards" className="mt-4 inline-block text-sm font-bold text-[var(--teal)]">{t("prew.add")} →</Link>
          </Card>
          <Card><p className="text-sm font-bold text-[#789087]">{t("pov.stayEyebrow")}</p><h3 className="mt-1 text-lg">{t("pov.codeTitle")}</h3><div className="mt-2 flex items-center gap-2"><span className={`size-2.5 rounded-full ${child.connected ? "bg-[#28a57d]" : "bg-[#f1b741]"}`} /><span className="text-sm font-semibold">{child.connected ? t("pov.joined", { name: child.name }) : t("pov.canConnect")}</span></div>{child.connectionCode ? <motion.div key={child.connectionCode} initial={{ scale: .95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-3 rounded-2xl border border-dashed border-[#d7ddcf] bg-[#f7f6f0] p-4 text-center"><p className="font-mono text-3xl font-bold tracking-[.2em] text-[var(--teal)]">{child.connectionCode}</p><p className="mt-2 text-xs text-[#77837b]">{t("pov.share", { name: child.name })}</p></motion.div> : <p className="mt-3 text-sm leading-6 text-[#718078]">{t("pov.codeLead")}</p>}<button onClick={generateCode} className="btn-3d btn-teal mt-4 min-h-12 w-full rounded-full px-5 text-sm">{child.connectionCode ? t("pov.newCode") : t("pov.genCode")}</button><Link href="/child/connect" className="mt-3 flex min-h-11 items-center justify-center rounded-full border border-[#e1e5da] text-sm font-semibold text-[#4d6960] hover:bg-[#f7f6f0]">{t("pov.openConnect")} →</Link></Card>
        </div>
      </section>
    </>}
    <p className="mt-8 rounded-2xl bg-[#f3f0e6] p-4 text-xs leading-5 text-[#617574]">{t("pov.foot")}</p>
  </div>;
}
