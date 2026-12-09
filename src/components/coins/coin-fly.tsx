"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AmiCoin } from "@/components/coins/ami-coin";
import { CountUp } from "@/components/ui/count-up";
import { coinClink, coinShower } from "@/lib/sfx";

const FLY = "ami-coins-fly";
const BUMP = "ami-wallet-bump";
type FlyDetail = { x: number; y: number; amount: number };

/** Send coins flying from a point on screen into the wallet in the header. */
export function emitCoins(amount: number, from?: { x: number; y: number }) {
  if (amount <= 0) return;
  const x = from?.x ?? window.innerWidth / 2, y = from?.y ?? window.innerHeight / 2;
  window.dispatchEvent(new CustomEvent<FlyDetail>(FLY, { detail: { x, y, amount } }));
}

type Flight = { id: number; x: number; y: number; tx: number; ty: number; delay: number };

/** Overlay that animates the flights; mount once per kids layout. */
export function CoinFlyLayer() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const reduce = useReducedMotion();
  useEffect(() => {
    let id = 0;
    const onFly = (e: Event) => {
      const { x, y, amount } = (e as CustomEvent<FlyDetail>).detail;
      const target = document.getElementById("ami-wallet")?.getBoundingClientRect();
      const tx = target ? target.left + 22 : window.innerWidth - 60, ty = target ? target.top + target.height / 2 : 30;
      if (reduce) { coinShower(3); window.dispatchEvent(new CustomEvent(BUMP, { detail: amount })); return; }
      const n = Math.min(10, Math.max(4, amount));
      const batch = Array.from({ length: n }, (_, i) => ({ id: ++id, x: x + (Math.random() - .5) * 60, y: y + (Math.random() - .5) * 40, tx, ty, delay: i * .07 }));
      setFlights((f) => [...f, ...batch]);
      // a clink as each coin lands in the wallet
      batch.forEach((_, i) => window.setTimeout(() => coinClink(), 820 + i * 70));
      window.setTimeout(() => window.dispatchEvent(new CustomEvent(BUMP, { detail: amount })), 900 + n * 70);
      window.setTimeout(() => setFlights((f) => f.filter((fl) => !batch.includes(fl))), 1400 + n * 70);
    };
    window.addEventListener(FLY, onFly);
    return () => window.removeEventListener(FLY, onFly);
  }, [reduce]);
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[60]">
    <AnimatePresence>
      {flights.map((f) => <motion.div key={f.id} className="absolute left-0 top-0"
        initial={{ x: f.x - 16, y: f.y - 16, scale: .3, opacity: 0, rotate: 0 }}
        animate={{ x: [f.x - 16, (f.x + f.tx) / 2 - 16, f.tx - 16], y: [f.y - 16, Math.min(f.y, f.ty) - 140, f.ty - 16], scale: [.3, 1.25, .55], opacity: [0, 1, 1], rotate: 540 }}
        exit={{ opacity: 0 }} transition={{ duration: .9, delay: f.delay, ease: [.5, 0, .25, 1] }}>
        <AmiCoin size={32} spin />
      </motion.div>)}
    </AnimatePresence>
  </div>;
}

/** Ami coin balance in the header. It hops and counts up when coins land. */
export function WalletPill({ coins, label }: { coins: number; label: string }) {
  const [plus, setPlus] = useState<{ id: number; n: number } | null>(null);
  const [kick, setKick] = useState(0);
  useEffect(() => {
    const onBump = (e: Event) => { setPlus({ id: Date.now(), n: (e as CustomEvent<number>).detail }); setKick((k) => k + 1); };
    window.addEventListener(BUMP, onBump);
    return () => window.removeEventListener(BUMP, onBump);
  }, []);
  return <motion.span id="ami-wallet" key={kick} className="relative inline-flex items-center gap-2 rounded-full bg-[#fff3c4] py-1.5 pl-1.5 pr-4 font-extrabold text-[#5d4512] shadow-[0_2px_0_#ecd48a]"
    initial={kick ? { scale: 1.25 } : false} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 12 }}>
    <AmiCoin size={30} spin />
    <span className="tabular-nums"><CountUp to={coins} from={plus ? Math.max(0, coins - plus.n) : coins} duration={.6} /></span>
    <span className="hidden text-xs font-bold sm:inline">{label}</span>
    <AnimatePresence>{plus && <motion.span key={plus.id} className="absolute -bottom-6 right-2 text-sm font-black text-[#c4900f]" initial={{ opacity: 0, y: -4 }} animate={{ opacity: [0, 1, 1, 0], y: 10 }} transition={{ duration: 1.4 }} onAnimationComplete={() => setPlus(null)}>+{plus.n}</motion.span>}</AnimatePresence>
  </motion.span>;
}
