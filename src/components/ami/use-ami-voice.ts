"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AmiUtterance } from "@/components/ami/ami-3d";
import type { AmiAction, AmiCue } from "@/components/ami/actions";
import { useI18n } from "@/lib/i18n/provider";
import { prepareVoice, setVoiceEnabled, speakSoftly, stopSpeaking, voiceEnabled, voiceSupported } from "@/lib/ami/voice";

/** Speak and move as Ami: soft voice in the current language when allowed, otherwise just the mouth. */
export function useAmiVoice() {
  const { speechLang } = useI18n();
  const [talking, setTalking] = useState(false);
  const [utterance, setUtterance] = useState<AmiUtterance>();
  const [cue, setCue] = useState<AmiCue>();
  const [enabled, setEnabled] = useState(true);
  const [supported, setSupported] = useState(false);
  const id = useRef(0);

  useEffect(() => {
    prepareVoice();
    setSupported(voiceSupported());
    setEnabled(voiceEnabled());
    return () => stopSpeaking();
  }, []);

  useEffect(() => { stopSpeaking(); setTalking(false); }, [speechLang]);

  const say = useCallback((text: string) => {
    const spoken = speakSoftly(text, { onStart: () => setTalking(true), onEnd: () => setTalking(false) }, speechLang);
    if (!spoken) setUtterance({ id: ++id.current, text });
  }, [speechLang]);

  const play = useCallback((name: AmiAction) => setCue({ id: ++id.current, name }), []);

  const toggle = useCallback(() => {
    setEnabled((on) => { setVoiceEnabled(!on); if (on) setTalking(false); return !on; });
  }, []);

  return { say, play, cue, talking, utterance, enabled, supported, toggle };
}
