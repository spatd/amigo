/** Ami's silhouette as the mark: a mint gumdrop with two glowing antenna bulbs. */
export function AmiMark({ className = "" }: { className?: string }) {
  return <svg viewBox="0 0 40 40" aria-hidden="true" className={`size-9 shrink-0 ${className}`}>
    <path d="M14 13 11 5M26 13l3-8" stroke="#a9dcbe" strokeWidth="3" strokeLinecap="round" />
    <circle cx="10.5" cy="4.8" r="3.4" fill="#ffe27a" />
    <circle cx="29.5" cy="4.8" r="3.4" fill="#ffe27a" />
    <path d="M7 24c0-8 5.6-13 13-13s13 5 13 13v4c0 5.5-5.4 9-13 9S7 33.5 7 28z" fill="url(#amiMarkFill)" />
    <circle cx="15.5" cy="22" r="1.7" fill="#143c3e" /><circle cx="24.5" cy="22" r="1.7" fill="#143c3e" />
    <path d="M17.6 25.4q2.4 2.2 4.8 0" stroke="#143c3e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    <defs><linearGradient id="amiMarkFill" x1="0" y1="0" x2="0" y2="1"><stop offset=".45" stopColor="#bfe8d2" /><stop offset="1" stopColor="#d4cbef" /></linearGradient></defs>
  </svg>;
}

export function Wordmark({ light = false }: { light?: boolean }) {
  return <span className={`inline-flex items-center gap-2 font-display text-[22px] font-semibold tracking-[-.02em] ${light ? "text-white" : "text-[var(--ink)]"}`}><AmiMark />amigo<span className="sr-only"> — growing at your own pace</span></span>;
}
