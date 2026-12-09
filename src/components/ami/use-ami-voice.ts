"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AmiUtterance } from "@/components/ami/ami-3d";
import type { AmiAction, AmiCue } from "@/components/ami/actions";
import { useI18n } from "@/lib/i18n/provider";
import { AMI_LINES } from "@/lib/ami/lines";
import { prepareVoice, setVoiceEnabled, speakSoftly, stopSpeaking, voiceEnabled, voiceSupported } from "@/lib/ami/voice";

/**
 * Speak and move as Ami. Lines that have a studio recording play in Ami's own
 * voice; anything else uses a soft browser voice, or just the mouth when voice is off.
 */
export function useAmiVoice() {
  const { speechLang, locale } = useI18n();
  const [talking, setTalking] = useState(false);
  const [utterance, setUtterance] = useState<AmiUtterance>();
  const [cue, setCue] = useState<AmiCue>();
  const [enabled, setEnabled] = useState(true);
  const [supported, setSupported] = useState(false);
  const id = useRef(0);
  const clip = useRef<HTMLAudioElement | null>(null);

  const stopClip = useCallback(() => { if (clip.current) { clip.current.pause(); clip.current = null; } }, []);

  useEffect(() => {
    prepareVoice();
    setSupported(voiceSupported());
    setEnabled(voiceEnabled());
    return () => { stopSpeaking(); stopClip(); };
  }, [stopClip]);

  useEffect(() => { stopSpeaking(); stopClip(); setTalking(false); }, [speechLang, stopClip]);

  const say = useCallback((text: string) => {
    stopClip();
    const spoken = speakSoftly(text, { onStart: () => setTalking(true), onEnd: () => setTalking(false) }, speechLang);
    if (!spoken) setUtterance({ id: ++id.current, text });
  }, [speechLang, stopClip]);

  /** Say a dictionary line: the recorded clip when there is one, otherwise `text` with the browser voice. */
  const sayLine = useCallback((key: string, text: string) => {
    if (!AMI_LINES[locale]?.has(key) || !voiceEnabled()) { say(text); return; }
    stopSpeaking(); stopClip();
    const audio = new Audio(`/voice/${locale}/${key}.mp3`);
    clip.current = audio;
    audio.onplay = () => setTalking(true);
    audio.onended = audio.onpause = () => { setTalking(false); if (clip.current === audio) clip.current = null; };
    audio.onerror = () => { setTalking(false); say(text); };
    audio.play().catch(() => setUtterance({ id: ++id.current, text }));
  }, [locale, say, stopClip]);

  const play = useCallback((name: AmiAction) => setCue({ id: ++id.current, name }), []);

  const toggle = useCallback(() => {
    setEnabled((on) => { setVoiceEnabled(!on); if (on) { setTalking(false); stopClip(); } return !on; });
  }, [stopClip]);

  /** Move Ami's mouth while some other audio (a recorded narration) is playing. */
  const lipSync = useCallback((on: boolean) => { if (on) { stopSpeaking(); stopClip(); } setTalking(on); }, [stopClip]);

  return { say, sayLine, play, cue, talking, utterance, enabled, supported, toggle, lipSync };
}
