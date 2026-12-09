/**
 * Small game sounds, synthesised with Web Audio (no files): coin clinks,
 * a success chime for a finished task and a soft pop for buying things.
 * Respect the same on/off switch as Ami's voice.
 */
import { voiceEnabled } from "@/lib/ami/voice";

let ctx: AudioContext | null = null;
function audio() {
  if (typeof window === "undefined" || !voiceEnabled()) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch { return null; }
}

function tone(a: AudioContext, freq: number, at: number, dur: number, type: OscillatorType, peak: number, glide?: number) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, at);
  if (glide) o.frequency.exponentialRampToValueAtTime(glide, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  o.connect(g).connect(a.destination);
  o.start(at); o.stop(at + dur + 0.02);
}

/** One bright metallic coin clink. */
export function coinClink(delay = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + delay;
  tone(a, 1975, t, 0.09, "square", 0.05);
  tone(a, 2637, t + 0.06, 0.32, "square", 0.045);
  tone(a, 5274, t + 0.06, 0.18, "sine", 0.02);
}

/** A little shower of coins: `count` clinks, slightly spread out. */
export function coinShower(count: number) {
  const n = Math.max(1, Math.min(8, count));
  for (let i = 0; i < n; i++) coinClink(i * 0.11 + Math.random() * 0.03);
}

/** Bright rising arpeggio for a finished task. */
export function successChime() {
  const a = audio(); if (!a) return;
  const t = a.currentTime;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(a, f, t + i * 0.09, 0.42, "triangle", 0.12));
  tone(a, 1568, t + 0.38, 0.5, "sine", 0.05);
}

/** Soft pop for buying or picking something. */
export function pop() {
  const a = audio(); if (!a) return;
  tone(a, 520, a.currentTime, 0.12, "sine", 0.14, 980);
}
