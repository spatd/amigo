"use client";

import { useId } from "react";

export type CoinTone = "gold" | "mint" | "lilac";

const TONES: Record<CoinTone, { hi: string; mid: string; lo: string; edge: string; emboss: string; shine: string }> = {
  gold: { hi: "#fff2b3", mid: "#f6c945", lo: "#d99a1f", edge: "#b97c12", emboss: "#c98a19", shine: "#fff9d6" },
  mint: { hi: "#e8fff3", mid: "#8fdcb6", lo: "#4fb38a", edge: "#3a8f6c", emboss: "#3f9e78", shine: "#f3fff9" },
  lilac: { hi: "#f6f0ff", mid: "#c9b6f2", lo: "#9a83d6", edge: "#7a62b8", emboss: "#866cc6", shine: "#fbf8ff" },
};

/** Flat face of an Ami coin: rim dots, inner ring and Ami's embossed silhouette. */
export function CoinFace({ tone = "gold", className = "" }: { tone?: CoinTone; className?: string }) {
  const id = useId().replace(/:/g, "");
  const c = TONES[tone];
  const dots = Array.from({ length: 24 }, (_, i) => { const a = (i / 24) * Math.PI * 2; return [50 + Math.cos(a) * 44, 50 + Math.sin(a) * 44]; });
  return <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <defs>
      <radialGradient id={`g${id}`} cx="35%" cy="30%" r="75%"><stop offset="0" stopColor={c.hi} /><stop offset=".45" stopColor={c.mid} /><stop offset="1" stopColor={c.lo} /></radialGradient>
      <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset=".25" stopColor={c.shine} stopOpacity=".0" /><stop offset=".45" stopColor={c.shine} stopOpacity=".65" /><stop offset=".6" stopColor={c.shine} stopOpacity="0" /></linearGradient>
    </defs>
    <circle cx="50" cy="50" r="49" fill={c.edge} />
    <circle cx="50" cy="50" r="47" fill={`url(#g${id})`} />
    {dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.6" fill={c.edge} opacity=".55" />)}
    <circle cx="50" cy="50" r="38" fill="none" stroke={c.edge} strokeOpacity=".45" strokeWidth="2" />
    {/* Ami emblem: light offset underneath + darker shape on top reads as a raised stamp */}
    <g transform="translate(0.8 1)" fill={c.shine} opacity=".7"><AmiEmblem color={c.shine} /></g>
    <g fill={c.emboss}><AmiEmblem color={c.emboss} /></g>
    <circle cx="50" cy="50" r="47" fill={`url(#s${id})`} />
  </svg>;
}

function AmiEmblem({ color }: { color: string }) {
  return <>
    <path d="M38 34 33 22M62 34l5-12" stroke={color} strokeWidth="4" strokeLinecap="round" fill="none" />
    <circle cx="32.5" cy="20.5" r="5" /><circle cx="67.5" cy="20.5" r="5" />
    <path d="M30 56c0-14 9-23 20-23s20 9 20 23v6c0 8-8 13-20 13s-20-5-20-13z" />
  </>;
}

/** A small coin with real thickness (stacked edge layers) that can spin in 3D with CSS. */
export function AmiCoin({ size = 28, tone = "gold", spin = false, className = "" }: { size?: number; tone?: CoinTone; spin?: boolean; className?: string }) {
  const c = TONES[tone];
  const depth = Math.max(3, Math.round(size / 9));
  // faces sit just outside the stack of edge layers; rotateY(180deg) flips Z, so the back face uses a positive offset
  const back = (depth - 1) * .9 + .4;
  return <span className={`ami-coin inline-block align-middle ${className}`} style={{ width: size, height: size }} aria-hidden="true">
    <span className={`ami-coin-body ${spin ? "ami-coin-spin" : ""}`}>
      {Array.from({ length: depth }, (_, i) => <span key={i} className="ami-coin-layer" style={{ background: c.edge, transform: `translateZ(${-i * .9}px)` }} />)}
      <span className="ami-coin-face" style={{ transform: "translateZ(.4px)" }}><CoinFace tone={tone} className="block size-full" /></span>
      <span className="ami-coin-face" style={{ transform: `rotateY(180deg) translateZ(${back}px)` }}><CoinFace tone={tone} className="block size-full" /></span>
    </span>
  </span>;
}

/** "12 Ami coins" pill. */
export function CoinAmount({ amount, tone = "gold", label, className = "" }: { amount: number; tone?: CoinTone; label?: string; className?: string }) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full bg-[#fff4cf] px-2.5 py-1 font-extrabold tabular-nums text-[#6d5216] ${className}`}>
    <AmiCoin size={18} tone={tone} />{amount}{label ? <span className="font-bold">{label}</span> : null}
  </span>;
}
