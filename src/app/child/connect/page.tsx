"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useAmiVoice } from "@/components/ami/use-ami-voice";
import { logActivity, readDemoFamily, updateDemoFamily } from "@/lib/demo/family-store";
import { useI18n } from "@/lib/i18n/provider";

export default function ChildConnectPage() {
  const { t } = useI18n();
  const [code, setCode] = useState("");
  const [error, setError] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const voice = useAmiVoice();
  const router = useRouter();

  function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(false);
    setConnecting(true);
    const normalized = code.trim().toUpperCase().replace(/\s+/g, "");
    const family = readDemoFamily();
    const child = family.children.find((item) => item.connectionCode === normalized && !item.connected);
    if (!child) { setError(true); setConnecting(false); voice.play("shake"); return; }
    voice.play("cheer");
    updateDemoFamily((current) => ({ ...current, activeChildId: child.id, children: current.children.map((item) => item.id === child.id ? { ...item, connected: true } : item) }));
    logActivity({ childId: child.id, kind: "connected", coins: 0 });
    window.setTimeout(() => router.push("/child"), 900);
  }

  return <section className="mx-auto grid max-w-4xl items-center gap-6 py-5 md:grid-cols-[.85fr_1.15fr] md:py-12">
    <div className="order-2 flex justify-center md:order-1"><div className="studio grain relative aspect-square w-full max-w-sm overflow-hidden rounded-[38px]"><div className="absolute inset-0"><AmiMascot size="large" className="!h-full !w-full" state="greeting" cue={voice.cue} talking={voice.talking} utterance={voice.utterance} interactive headroom={.6} shadowColor="#1d625f" /></div><p className="absolute bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/85 px-4 py-2 text-xs font-bold text-[#4d7369]">{t("con.ready")}</p></div></div>
    <div className="order-1 md:order-2">
      <Link href="/register" className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold text-[#617574] hover:bg-white">← {t("con.back")}</Link>
      <p className="mt-5 text-sm font-bold text-[#648179]">{t("con.eyebrow")}</p>
      <h1 className="mt-1 max-w-lg text-3xl leading-tight sm:text-4xl">{t("con.title")}</h1>
      <p className="mt-3 max-w-lg leading-7 text-[#617574]">{t("con.lead")}</p>
      <form onSubmit={connect} className="mt-6 max-w-lg">
        <label htmlFor="connection-code" className="text-sm font-bold">{t("con.label")}</label>
        <motion.input id="connection-code" value={code} onChange={(event) => { setCode(event.target.value.toUpperCase()); setError(false); }} autoComplete="one-time-code" maxLength={12} placeholder="ABC123"
          animate={error ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }} transition={{ duration: .45 }}
          className="mt-2 min-h-14 w-full rounded-[18px] border-2 border-[#dfe5d9] bg-white px-5 text-center font-mono text-2xl font-bold uppercase tracking-[.22em] outline-none placeholder:text-[#b9c1b9] focus:border-[var(--teal)]" aria-describedby={error ? "connect-error" : "connect-help"} aria-invalid={error} />
        {error ? <p id="connect-error" role="alert" className="mt-2 rounded-xl bg-[#fff0e9] px-3 py-2 text-sm text-[#a94f3c]">{t("con.error")}</p> : <p id="connect-help" className="mt-2 text-xs text-[#85918a]">{t("con.help")}</p>}
        <button disabled={connecting || code.trim().length < 4} className="btn-3d btn-teal mt-4 min-h-[52px] w-full rounded-full px-6 disabled:cursor-not-allowed">{connecting ? t("con.connecting") : t("con.cta")}</button>
      </form>
      <p className="mt-4 text-xs text-[#89948d]">{t("con.foot")}</p>
    </div>
  </section>;
}
