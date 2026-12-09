"use client";

import { useEffect, useRef, useState } from "react";
import { AmiCoin, type CoinTone } from "@/components/coins/ami-coin";
import type { CoinSceneController } from "@/components/coins/coin-scene";

/** Spinning 3D Ami coin(s). Bump `celebrate` to make them hop and whirl. */
export function AmiCoin3D({ tone = "gold", count = 1, celebrate = 0, className = "" }: { tone?: CoinTone; count?: number; celebrate?: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const ctrl = useRef<CoinSceneController | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "fallback">("loading");

  useEffect(() => {
    let cancelled = false;
    const el = host.current;
    if (!el) return;
    import("@/components/coins/coin-scene").then(({ createCoinScene }) => {
      if (cancelled) return;
      ctrl.current = createCoinScene(el, tone, count);
      setState("ready");
    }).catch(() => { if (!cancelled) setState("fallback"); });
    return () => { cancelled = true; ctrl.current?.dispose(); ctrl.current = null; };
  }, [tone, count]);

  useEffect(() => { if (celebrate) ctrl.current?.celebrate(); }, [celebrate]);

  return <div className={`relative ${className}`} aria-hidden="true">
    <div ref={host} className={`absolute inset-0 transition-opacity duration-500 ${state === "ready" ? "opacity-100" : "opacity-0"}`} />
    {state !== "ready" && <div className="absolute inset-0 grid place-items-center"><AmiCoin size={64} tone={tone} spin /></div>}
  </div>;
}
