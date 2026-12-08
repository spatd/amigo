export function CoinBalance() {
  return <div className="grain flex min-h-[112px] items-center gap-4 rounded-[28px] bg-[#fff3c4] p-5">
    <span className="coin-spark grid size-14 place-items-center rounded-full bg-[var(--glow)] font-display text-2xl text-[#7a5d12] shadow-[inset_0_-4px_0_var(--glow-lip),0_6px_14px_-6px_rgba(180,140,30,.6)]" aria-hidden="true">✦</span>
    <div><p className="text-sm font-bold text-[#7d6940]">My coins</p><p className="font-display text-3xl text-[#483b25]">24 <span className="text-base">coins</span></p><p className="mt-0.5 text-[11px] font-semibold text-[#857650]">Demo coins, just for fun</p></div>
  </div>;
}
