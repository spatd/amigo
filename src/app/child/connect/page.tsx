"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { readDemoFamily, updateDemoFamily } from "@/lib/demo/family-store";

export default function ChildConnectPage() {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [connecting, setConnecting] = useState(false);
  const router = useRouter();

  function connect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setConnecting(true);
    const normalized = code.trim().toUpperCase().replace(/\s+/g, "");
    const family = readDemoFamily();
    const child = family.children.find((item) => item.connectionCode === normalized && !item.connected);
    if (!child) {
      setError("We couldn’t find that code. Ask your grown-up to check it and try again.");
      setConnecting(false);
      return;
    }
    updateDemoFamily((current) => ({ ...current, activeChildId: child.id, children: current.children.map((item) => item.id === child.id ? { ...item, connected: true } : item) }));
    router.push("/child");
  }

  return <section className="mx-auto grid max-w-4xl items-center gap-6 py-5 md:grid-cols-[.8fr_1.2fr] md:py-12"><div className="order-2 flex justify-center md:order-1"><div className="relative grid min-h-64 w-full max-w-sm place-items-center overflow-hidden rounded-[38px] bg-[#dff3e9] sm:min-h-80"><span className="absolute right-12 top-12 text-3xl text-[#eab94e]">✦</span><span className="absolute bottom-12 left-12 text-2xl text-[#f47f67]">✧</span><AmiMascot size="large" className="relative z-10 w-56 sm:w-64" mood="curious"/><p className="absolute bottom-5 rounded-full bg-white/80 px-4 py-2 text-xs font-bold text-[#4d7369]">Ami is ready to say hello!</p></div></div><div className="order-1 md:order-2"><Link href="/register" className="inline-flex min-h-10 items-center rounded-full px-3 text-sm font-semibold text-[#617574] hover:bg-white">← Back to choose a role</Link><p className="mt-5 text-xs font-bold uppercase tracking-[.16em] text-[#648179]">A little hello</p><h1 className="mt-2 max-w-lg text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-4xl">Let&apos;s meet your parent on AMIGO!</h1><p className="mt-3 max-w-lg leading-7 text-[#617574]">Ask your parent or grown-up for the special code they made for you. Then we can open your very own space.</p><form onSubmit={connect} className="mt-6 max-w-lg"><label htmlFor="connection-code" className="text-sm font-bold">Your connection code</label><input id="connection-code" value={code} onChange={(event) => { setCode(event.target.value.toUpperCase()); setError(""); }} autoComplete="one-time-code" maxLength={12} placeholder="ABC123" className="mt-2 min-h-14 w-full rounded-[18px] border border-[#dfe5d9] bg-white px-5 text-center font-mono text-2xl font-bold tracking-[.22em] uppercase outline-none placeholder:text-[#b9c1b9] focus:border-[#167f78]" aria-describedby={error ? "connect-error" : "connect-help"} aria-invalid={Boolean(error)}/>{error ? <p id="connect-error" role="alert" className="mt-2 rounded-xl bg-[#fff0e9] px-3 py-2 text-sm text-[#a94f3c]">{error}</p> : <p id="connect-help" className="mt-2 text-xs text-[#85918a]">This demo code comes from your parent’s space.</p>}<button disabled={connecting || code.trim().length < 4} className="mt-4 min-h-13 w-full rounded-full bg-[#167f78] px-6 font-bold text-white transition hover:bg-[#116a64] disabled:cursor-not-allowed disabled:opacity-50">{connecting ? "Connecting…" : "Connect to my space →"}</button></form><p className="mt-4 text-xs text-[#89948d]">Demo connection · Your parent needs to create a profile and code first.</p></div></section>;
}
