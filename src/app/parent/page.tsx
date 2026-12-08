"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { makeConnectionCode, updateDemoFamily, type DemoChild } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";

const goals = [["pov.goal1", "🥣"], ["pov.goal2", "🎒"], ["pov.goal3", "🪴"]] as const;

export default function ParentPage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const [showAdd, setShowAdd] = useState(false);
  const [childName, setChildName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const child = useMemo(() => family.children.find((item) => item.id === (selectedId ?? family.activeChildId)) ?? family.children[0], [family.children, family.activeChildId, selectedId]);
  const rise = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * .05, duration: .4, ease: [.23, 1, .32, 1] as const } });

  function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = childName.trim();
    if (!name) return;
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `child-${Date.now()}`;
    const next: DemoChild = { id, name, connectionCode: "", connected: false, createdAt: new Date().toISOString(), completedAdventureIds: [], coins: 0, redeemedRewardIds: [] };
    updateDemoFamily((current) => ({ ...current, children: [...current.children, next], activeChildId: id }));
    setSelectedId(id);
    setChildName("");
    setShowAdd(false);
    setNotice(t("pov.created", { name }));
  }

  function generateCode() {
    if (!child) return;
    updateDemoFamily((current) => ({ ...current, children: current.children.map((item) => item.id === child.id ? { ...item, connectionCode: makeConnectionCode(current.children) } : item) }));
    setNotice(t("pov.codeCreated", { name: child.name }));
  }

  return <div>
    <div className="flex flex-wrap items-end justify-between gap-4"><div><Badge>{t("pov.badge")}</Badge><h1 className="mt-4 text-3xl md:text-4xl">{t("pov.welcome")} <span aria-hidden="true">☀️</span></h1><p className="mt-2 text-[#617574]">{t("pov.lead")}</p></div><button onClick={() => setShowAdd((open) => !open)} className="btn-3d btn-teal min-h-12 rounded-full px-5 text-sm">＋ {t("pov.add")}</button></div>
    <AnimatePresence>{notice && <motion.p role="status" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 rounded-2xl bg-[var(--mint-wash)] px-4 py-3 text-sm text-[#41685e]">{notice}</motion.p>}</AnimatePresence>
    <AnimatePresence>{showAdd && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: .25, ease: [.23, 1, .32, 1] }} className="overflow-hidden"><Card className="mt-6 max-w-xl"><div className="flex items-start justify-between"><div><p className="text-sm font-bold text-[#6a897e]">{t("pov.newEyebrow")}</p><h2 className="mt-1 text-xl">{t("pov.newTitle")}</h2></div><button aria-label={t("pov.closeForm")} onClick={() => setShowAdd(false)} className="grid size-10 place-items-center rounded-full bg-[#f2f0e7] text-xl active:scale-95">×</button></div><form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={createProfile}><label className="sr-only" htmlFor="child-name">{t("pov.nameLabel")}</label><input id="child-name" value={childName} onChange={(event) => setChildName(event.target.value)} required maxLength={50} placeholder={t("pov.namePh")} className="min-h-12 flex-1 rounded-2xl border border-[#e3e5dc] bg-white px-4 outline-none focus:border-[var(--teal)]" /><button className="btn-3d btn-glow min-h-12 rounded-full px-5">{t("pov.create")}</button></form><p className="mt-3 text-xs text-[#85918a]">{t("pov.formNote")}</p></Card></motion.div>}</AnimatePresence>

    {!ready ? <Card className="mt-8 animate-pulse"><div className="h-5 w-40 rounded bg-[#edf0e9]" /><div className="mt-4 h-16 rounded bg-[#edf0e9]" /></Card> : !child ? <section className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><Card className="flex flex-col items-start bg-[var(--mint-wash)] p-7 sm:p-9"><span className="grid size-14 place-items-center rounded-[18px] bg-white text-3xl">🌱</span><p className="mt-5 text-sm font-bold text-[#5e8074]">{t("pov.firstEyebrow")}</p><h2 className="mt-1 max-w-lg text-2xl">{t("pov.firstTitle")}</h2><p className="mt-3 max-w-lg leading-7 text-[#57736a]">{t("pov.firstLead")}</p><button onClick={() => setShowAdd(true)} className="btn-3d btn-teal mt-6 min-h-12 rounded-full px-5">＋ {t("pov.firstCta")}</button></Card><Card className="p-7"><h2 className="text-lg">{t("pov.howTitle")}</h2><ol className="mt-5 space-y-4">{([["1", "pov.how1", "pov.how1b"], ["2", "pov.how2", "pov.how2b"], ["3", "pov.how3", "pov.how3b"]] as const).map(([n, title, body]) => <li key={n} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff0ca] text-sm font-bold">{n}</span><div><p className="font-semibold">{t(title)}</p><p className="mt-0.5 text-sm text-[#718078]">{t(body)}</p></div></li>)}</ol><p className="mt-5 rounded-xl bg-[#f7f5ee] p-3 text-xs leading-5 text-[#78837c]">{t("pov.howNote")}</p></Card></section> : <>
      {family.children.length > 1 && <label className="mt-6 inline-flex items-center gap-3 rounded-full bg-white px-4 py-2 text-sm font-semibold">{t("pov.childSpace")}<select value={child.id} onChange={(event) => setSelectedId(event.target.value)} className="rounded-full border-0 bg-[#f3f3eb] px-3 py-2"><option value="">{t("pov.chooseChild")}</option>{family.children.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>}
      <section className="mt-8 grid gap-4 md:grid-cols-3">
        <motion.div {...rise(0)}><Card className="h-full bg-[var(--mint-wash)]"><p className="text-sm text-[#52746e]">{t("pov.connection")}</p><div className="mt-3 flex items-center gap-2"><span className={`size-2.5 rounded-full ${child.connected ? "bg-[#28a57d]" : "bg-[#f1b741]"}`} /><p className="text-2xl font-semibold">{child.connected ? t("pov.connected") : t("pov.waiting")}</p></div><p className="mt-2 text-xs text-[#617574]">{child.connected ? t("pov.joined", { name: child.name }) : t("pov.canConnect")}</p></Card></motion.div>
        <motion.div {...rise(1)}><Card className="h-full bg-[#fff1d2]"><p className="text-sm text-[#76613d]">{t("pov.profile")}</p><p className="mt-3 text-2xl font-semibold">{child.name}</p><p className="mt-2 text-xs text-[#766f5f]">{t("pov.ownSpace")}</p></Card></motion.div>
        <motion.div {...rise(2)}><Card className="h-full bg-[#fce9e2]"><p className="text-sm text-[#8a594b]">{t("pov.wins")}</p><p className="mt-3 text-3xl font-semibold">{child.completedAdventureIds.length} <span className="text-base font-normal">{t("pov.adventures")}</span></p><p className="mt-2 text-xs text-[#806f68]">{t("pov.shared")}</p></Card></motion.div>
      </section>
      <section className="mt-7 grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <Card><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-sm font-bold text-[#789087]">{t("pov.nextEyebrow")}</p><h2 className="mt-1 text-xl">{t("pov.goals", { name: child.name })}</h2></div><Link href="/parent/children" className="text-sm font-semibold text-[var(--teal)]">{t("pov.profileLink")} →</Link></div><div className="mt-5 space-y-3">{goals.slice(0, child.connected ? 3 : 2).map(([goal, icon], index) => <div key={goal} className="flex items-center gap-3 rounded-2xl bg-[#f7f6f0] p-3"><span className="grid size-10 place-items-center rounded-xl bg-white text-xl">{icon}</span><div className="flex-1"><p className="text-sm font-semibold">{t(goal)}</p><p className="mt-0.5 text-xs text-[#87928b]">{t("pov.picked")}</p></div><span className="text-xs text-[#718078]">{index === 0 && child.completedAdventureIds.includes("choose-food") ? t("pov.triedMark") : t("pov.ready")}</span></div>)}</div></Card>
        <Card><p className="text-sm font-bold text-[#789087]">{t("pov.stayEyebrow")}</p><h2 className="mt-1 text-xl">{t("pov.codeTitle")}</h2>{child.connectionCode ? <motion.div key={child.connectionCode} initial={{ scale: .95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 rounded-2xl border border-dashed border-[#d7ddcf] bg-[#f7f6f0] p-4 text-center"><p className="font-mono text-3xl font-bold tracking-[.2em] text-[var(--teal)]">{child.connectionCode}</p><p className="mt-2 text-xs text-[#77837b]">{t("pov.share", { name: child.name })}</p></motion.div> : <p className="mt-3 text-sm leading-6 text-[#718078]">{t("pov.codeLead")}</p>}<button onClick={generateCode} className="btn-3d btn-teal mt-4 min-h-12 w-full rounded-full px-5 text-sm">{child.connectionCode ? t("pov.newCode") : t("pov.genCode")}</button><Link href="/child/connect" className="mt-3 flex min-h-11 items-center justify-center rounded-full border border-[#e1e5da] text-sm font-semibold text-[#4d6960] hover:bg-[#f7f6f0]">{t("pov.openConnect")} →</Link><p className="mt-3 text-center text-[11px] text-[#89938c]">{t("pov.codeLocal")}</p></Card>
      </section>
      <section className="mt-5 grid gap-4 sm:grid-cols-3">{([["pov.rewEyebrow", "pov.rewTitle", "pov.rewLead", "pov.rewCta", "/parent/rewards", "bg-[#f4f0e4]"], ["pov.noteEyebrow", "pov.noteTitle", "pov.noteLead", "pov.noteCta", "/parent/observations", "bg-white"], ["pov.setEyebrow", "pov.setTitle", "pov.setLead", "pov.setCta", "/parent/settings", "bg-white"]] as const).map(([eyebrow, title, lead, cta, href, bg], i) => <motion.div key={href} {...rise(i)}><Card className={`flex h-full flex-col justify-between gap-4 ${bg}`}><div><p className="text-sm font-bold text-[#789087]">{t(eyebrow)}</p><h2 className="mt-1 text-lg">{t(title)}</h2><p className="mt-1 text-sm text-[#718078]">{t(lead)}</p></div><Link href={href} className="chip-3d w-fit rounded-full border-2 border-[var(--line)] bg-white px-4 py-2.5 text-sm font-bold">{t(cta)} →</Link></Card></motion.div>)}</section>
    </>}
    <p className="mt-8 rounded-2xl bg-[#f3f0e6] p-4 text-xs leading-5 text-[#617574]">{t("pov.foot")}</p>
  </div>;
}
