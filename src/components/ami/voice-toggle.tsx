"use client";

import { useI18n } from "@/lib/i18n/provider";

/** Mute / unmute Ami's voice. The choice is remembered in this browser. */
export function VoiceToggle({ enabled, onToggle, tone = "dark" }: { enabled: boolean; onToggle: () => void; tone?: "dark" | "light" }) {
  const { t } = useI18n();
  const base = tone === "light" ? "bg-white/20 text-white hover:bg-white/30" : "bg-[var(--mint-wash)] text-[var(--ink)] hover:bg-[var(--mint)]";
  const label = enabled ? t("ami.voiceOff") : t("ami.voiceOn");
  return <button type="button" onClick={onToggle} aria-pressed={enabled} aria-label={label} title={label} className={`grid size-10 place-items-center rounded-full transition-colors active:scale-95 ${base}`}>
    {enabled
      ? <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /><path d="M19 6a8.5 8.5 0 0 1 0 12" /></svg>
      : <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l5 6M22 9l-5 6" /></svg>}
  </button>;
}
