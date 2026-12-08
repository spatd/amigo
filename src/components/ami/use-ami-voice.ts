"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AmiUtterance } from "@/components/ami/ami-3d";
import { prepareVoice, setVoiceEnabled, speakSoftly, stopSpeaking, voiceEnabled, voiceSupported } from "@/lib/ami/voice";

/** Speak as Ami: soft voice when allowed, otherwise just move the mouth. */
export function useAmiVoice() {
  const [talking, setTalking] = useState(false);
  const [utterance, setUtterance] = useState<AmiUtterance>();
  const [enabled, setEnabled] = useState(true);
  const [supported, setSupported] = useState(false);
  const id = useRef(0);

  useEffect(() => {
    prepareVoice();
    setSupported(voiceSupported());
    setEnabled(voiceEnabled());
    return () => stopSpeaking();
  }, []);

  const say = useCallback((text: string) => {
    const spoken = speakSoftly(text, { onStart: () => setTalking(true), onEnd: () => setTalking(false) });
    if (!spoken) setUtterance({ id: ++id.current, text });
  }, []);

  const toggle = useCallback(() => {
    setEnabled((on) => { setVoiceEnabled(!on); if (on) setTalking(false); return !on; });
  }, []);

  return { say, talking, utterance, enabled, supported, toggle };
}
