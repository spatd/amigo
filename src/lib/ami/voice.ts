/**
 * Ami's voice: the browser's own speech synthesis, tuned to sound like a calm,
 * gentle helper. No audio leaves the device and nothing is recorded.
 */

export type SpeakHandlers = { onStart?: () => void; onEnd?: () => void };

// Natural (neural) voices first, then the softer classic ones. Matched by name.
const PREFERRED = [
  /aria.*natural/i, /jenny.*natural/i, /ava.*(natural|multilingual)/i, /emma.*(natural|multilingual)/i,
  /michelle.*natural/i, /libby.*natural/i, /sonia.*natural/i, /natural/i,
  /samantha/i, /karen/i, /moira/i, /google uk english female/i, /google us english/i, /zira/i,
];
const STORAGE_KEY = "amigo.ami-voice";

let cached: SpeechSynthesisVoice | null | undefined;

export function voiceSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

function pickVoice(lang: string): SpeechSynthesisVoice | null {
  if (cached !== undefined) return cached;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null; // not loaded yet; try again next time
  const base = lang.slice(0, 2).toLowerCase();
  const sameLang = voices.filter((v) => v.lang.toLowerCase().startsWith(base));
  const pool = sameLang.length ? sameLang : voices;
  for (const pattern of PREFERRED) {
    const hit = pool.find((v) => pattern.test(v.name));
    if (hit) return (cached = hit);
  }
  return (cached = pool.find((v) => v.localService) ?? pool[0] ?? null);
}

/** Warm the voice list early; some browsers load it asynchronously. */
export function prepareVoice() {
  if (!voiceSupported()) return;
  window.speechSynthesis.getVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => { cached = undefined; }, { once: true });
}

export function voiceEnabled() {
  try { return window.localStorage.getItem(STORAGE_KEY) !== "off"; } catch { return true; }
}

export function setVoiceEnabled(on: boolean) {
  try { window.localStorage.setItem(STORAGE_KEY, on ? "on" : "off"); } catch { /* private mode: keep the choice for this visit only */ }
  if (!on) stopSpeaking();
}

export function stopSpeaking() {
  if (voiceSupported()) window.speechSynthesis.cancel();
}

/** Speak softly. Returns false when the voice is off or unavailable. */
export function speakSoftly(text: string, handlers: SpeakHandlers = {}, lang = "en-US"): boolean {
  if (!voiceSupported() || !voiceEnabled()) return false;
  const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✦✧★☆]/gu, "").replace(/[“”«»"]/g, "").trim();
  if (!clean) return false;
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(clean);
    const voice = pickVoice(lang);
    if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = lang;
    // A little slower and a touch brighter than default reads as calm and kind, not robotic.
    u.rate = 0.9;
    u.pitch = voice && /natural|multilingual/i.test(voice.name) ? 1.05 : 1.15;
    u.volume = 0.85;
    u.onstart = () => handlers.onStart?.();
    u.onend = () => handlers.onEnd?.();
    u.onerror = () => handlers.onEnd?.();
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}
