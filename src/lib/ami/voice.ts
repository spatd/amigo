/**
 * Ami's voice: the browser's own speech synthesis, tuned to sound like a calm,
 * gentle helper. No audio leaves the device and nothing is recorded.
 */

export type SpeakHandlers = { onStart?: () => void; onEnd?: () => void };

// Natural (neural) voices first, then softer classic ones. Matched by voice name.
const PREFERRED: Record<string, RegExp[]> = {
  en: [/ana.*natural/i, /aria.*natural/i, /jenny.*natural/i, /ava.*(natural|multilingual)/i, /emma.*(natural|multilingual)/i, /michelle.*natural/i, /libby.*natural/i, /sonia.*natural/i, /natural/i, /samantha/i, /karen/i, /google uk english female/i, /google us english/i, /zira/i],
  ru: [/svetlana.*natural/i, /dariya.*natural/i, /natural/i, /google русский/i, /milena/i, /irina/i, /pavel/i],
  kk: [/aigul.*natural/i, /daulet.*natural/i, /natural/i, /kazakh|қазақ/i],
};
const ENABLED_KEY = "amigo.ami-voice";
const CHOICE_KEY = (base: string) => `amigo.ami-voice.${base}`;

export function voiceSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

const baseOf = (lang: string) => lang.slice(0, 2).toLowerCase();

/** All voices the browser offers, once they have loaded. */
export function listVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!voiceSupported()) return Promise.resolve([]);
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => resolve(synth.getVoices());
    synth.addEventListener?.("voiceschanged", done, { once: true });
    window.setTimeout(done, 1500);
  });
}

export function voicesFor(voices: SpeechSynthesisVoice[], lang: string) {
  const base = baseOf(lang);
  return voices.filter((v) => baseOf(v.lang) === base);
}

export function chosenVoiceUri(lang: string): string | null {
  try { return window.localStorage.getItem(CHOICE_KEY(baseOf(lang))); } catch { return null; }
}

export function setChosenVoice(lang: string, uri: string | null) {
  try {
    if (uri) window.localStorage.setItem(CHOICE_KEY(baseOf(lang)), uri);
    else window.localStorage.removeItem(CHOICE_KEY(baseOf(lang)));
  } catch { /* storage blocked: the choice lasts for this visit only */ }
}

/** The voice Ami will use for a language: the family's choice, else the softest available. */
export function pickVoice(lang: string, voices = voiceSupported() ? window.speechSynthesis.getVoices() : []): SpeechSynthesisVoice | null {
  const pool = voicesFor(voices, lang);
  if (!pool.length) return null;
  const chosen = chosenVoiceUri(lang);
  const picked = chosen ? pool.find((v) => v.voiceURI === chosen) : undefined;
  if (picked) return picked;
  for (const pattern of PREFERRED[baseOf(lang)] ?? []) {
    const hit = pool.find((v) => pattern.test(v.name));
    if (hit) return hit;
  }
  return pool.find((v) => v.localService) ?? pool[0];
}

export function prepareVoice() {
  if (voiceSupported()) window.speechSynthesis.getVoices();
}

export function voiceEnabled() {
  try { return window.localStorage.getItem(ENABLED_KEY) !== "off"; } catch { return true; }
}

export function setVoiceEnabled(on: boolean) {
  try { window.localStorage.setItem(ENABLED_KEY, on ? "on" : "off"); } catch { /* keep for this visit */ }
  if (!on) stopSpeaking();
}

export function stopSpeaking() {
  if (voiceSupported()) window.speechSynthesis.cancel();
}

/** Calm settings: a little slower, a touch brighter on classic voices, never loud. */
export function softUtterance(text: string, voice: SpeechSynthesisVoice | null, lang: string) {
  const u = new SpeechSynthesisUtterance(text);
  if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = lang;
  u.rate = 0.9;
  u.pitch = voice && /natural|multilingual|online/i.test(voice.name) ? 1.05 : 1.15;
  u.volume = 0.85;
  return u;
}

/** Speak softly in the given language. Returns false when the voice is off or no voice fits. */
export function speakSoftly(text: string, handlers: SpeakHandlers = {}, lang = "en-US"): boolean {
  if (!voiceSupported() || !voiceEnabled()) return false;
  const clean = text.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✦✧★☆]/gu, "").replace(/[“”«»"]/g, "").trim();
  if (!clean) return false;
  const voice = pickVoice(lang);
  if (!voice) return false; // e.g. no Kazakh voice on this device: Ami still mouths the words
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = softUtterance(clean, voice, lang);
    u.onstart = () => handlers.onStart?.();
    u.onend = () => handlers.onEnd?.();
    u.onerror = () => handlers.onEnd?.();
    synth.speak(u);
    return true;
  } catch {
    return false;
  }
}
