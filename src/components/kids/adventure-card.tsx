"use client";

import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

export type Adventure = { id: "snack" | "backpack" | "plant"; icon: string; tint: string };

export function AdventureCard({ adventure, onSelect }: { adventure: Adventure; onSelect: (adventure: Adventure) => void }) {
  const { t } = useI18n();
  return <button onClick={() => onSelect(adventure)} className={`group chip-3d flex min-h-[176px] w-full flex-col items-start rounded-[28px] border-2 border-white/70 ${adventure.tint} p-5 text-left`}>
    <span className="grid size-14 place-items-center rounded-[20px] bg-white text-3xl shadow-[0_3px_0_rgba(20,60,62,.08)] transition-transform duration-300 [transition-timing-function:cubic-bezier(.3,1.6,.5,1)] group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:scale-110" aria-hidden="true">{adventure.icon}</span>
    <span className="mt-4 font-display text-xl">{t(`kadv.${adventure.id}.title` as MessageKey)}</span>
    <span className="mt-1 flex w-full items-center justify-between text-sm font-semibold text-[#5d716c]"><span>{t(`kadv.${adventure.id}.prompt` as MessageKey)}</span><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-white/80 transition-transform group-hover:translate-x-1">›</span></span>
  </button>;
}
