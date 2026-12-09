"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { AmiState } from "@/components/kids/ami-mascot";
import type { AmiOutfit, AmiSceneController } from "@/components/ami/ami-scene";
import type { AmiCue } from "@/components/ami/actions";

export type AmiUtterance = { id: number; text: string };

type Props = {
  state?: AmiState;
  /** True while Ami's voice is audible; drives the mouth. */
  talking?: boolean;
  /** Mouth-only speech (voice off): each new id plays the text's syllables. */
  utterance?: AmiUtterance;
  /** Each new id plays the named move once. */
  cue?: AmiCue;
  /** Accessories Ami wears. */
  outfit?: AmiOutfit;
  interactive?: boolean;
  onTap?: () => void;
  shadowColor?: string;
  headroom?: number;
  className?: string;
  label?: string;
};

export function Ami3D({ state = "idle", talking = false, utterance, cue, outfit, interactive = false, onTap, shadowColor, headroom = 0, className = "", label = "Ami, a soft mint creature with glowing antennae, hugging a little cloud" }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const ctrl = useRef<AmiSceneController | null>(null);
  const tapRef = useRef(onTap);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  tapRef.current = onTap;

  useEffect(() => {
    let cancelled = false;
    const el = host.current;
    if (!el) return;
    import("@/components/ami/ami-scene")
      .then(({ createAmiScene }) => {
        if (cancelled) return;
        ctrl.current = createAmiScene(el, { interactive, shadowColor, headroom, onTap: () => tapRef.current?.() });
        setStatus("ready");
      })
      .catch(() => { if (!cancelled) setStatus("fallback"); });
    return () => { cancelled = true; ctrl.current?.dispose(); ctrl.current = null; };
  }, [interactive, shadowColor, headroom]);

  useEffect(() => { ctrl.current?.setState(state); }, [state, status]);
  useEffect(() => { ctrl.current?.setTalking(talking); }, [talking, status]);
  useEffect(() => { if (utterance) ctrl.current?.mouthText(utterance.text); }, [utterance?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (cue) ctrl.current?.play(cue.name); }, [cue?.id, status]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { ctrl.current?.setOutfit(outfit ?? {}); }, [outfit?.head, outfit?.face, outfit?.neck, status]); // eslint-disable-line react-hooks/exhaustive-deps

  return <div className={`relative ${className}`} role="img" aria-label={label}>
    <div ref={host} className={`absolute inset-0 transition-opacity duration-700 ${status === "ready" ? "opacity-100" : "opacity-0"}`} />
    {status === "loading" && <div aria-hidden="true" className="absolute inset-[18%_22%_8%] animate-pulse rounded-[48%_48%_40%_40%] bg-[radial-gradient(circle_at_50%_35%,#d7f1e2,#cfc6ea)] opacity-70" />}
    {status === "fallback" && <Image src="/assets/ami/ami-reference.png" alt="" fill sizes="400px" className="rounded-[28px] object-cover" />}
  </div>;
}
