"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Wordmark } from "@/components/brand/wordmark";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { LanguageSwitch } from "@/components/ui/language-switch";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";
import { chosenVoiceUri, listVoices, pickVoice, setChosenVoice, softUtterance, voiceSupported, voicesFor } from "@/lib/ami/voice";
import { Sticker } from "@/components/stickers/sticker";

type VoiceRow = { uri: string; name: string; lang: string; local: boolean };

export default function VoicesPage() {
  const { t } = useI18n();
  const [voices, setVoices] = useState<SpeechSynthesisVoice[] | null>(null);
  const [chosen, setChosen] = useState<Record<string, string | null>>({});
  const [playing, setPlaying] = useState<string | null>(null);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(voiceSupported());
    listVoices().then((v) => { setVoices(v); setChosen(Object.fromEntries(LOCALES.map((l) => [l, chosenVoiceUri(LOCALE_LABELS[l].speech)]))); });
    return () => { if (voiceSupported()) window.speechSynthesis.cancel(); };
  }, []);

  function listen(locale: Locale, voice: SpeechSynthesisVoice | null) {
    if (!voiceSupported()) return;
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = softUtterance(t(`voices.sample.${locale}`), voice, LOCALE_LABELS[locale].speech);
    const id = voice?.voiceURI ?? `auto-${locale}`;
    u.onstart = () => setPlaying(id);
    u.onend = () => setPlaying(null);
    u.onerror = () => setPlaying(null);
    synth.speak(u);
  }

  function choose(locale: Locale, uri: string | null) {
    setChosenVoice(LOCALE_LABELS[locale].speech, uri);
    setChosen((c) => ({ ...c, [locale]: uri }));
  }

  return <main className="min-h-screen bg-[var(--paper)] px-5 pb-16 sm:px-8">
    <header className="mx-auto flex max-w-5xl items-center justify-between py-5"><Link href="/" aria-label="AMIGO home"><Wordmark /></Link><LanguageSwitch id="voices-lang" /></header>
    <section className="studio grain relative mx-auto grid max-w-5xl items-center overflow-hidden rounded-[36px] sm:grid-cols-[1.2fr_.8fr]">
      <div className="p-7 sm:p-10"><h1 className="text-4xl text-white sm:text-5xl">{t("voices.title")}</h1><p className="mt-3 max-w-lg text-lg font-semibold leading-7 text-white/85">{t("voices.lead")}</p>{!supported && <p className="mt-4 rounded-2xl bg-white/20 p-3 text-sm font-bold text-white">{t("voices.unsupported")}</p>}</div>
      <div className="relative h-64 sm:h-80"><div className="absolute inset-0"><AmiMascot size="large" className="!h-full !w-full" talking={playing !== null} state={playing ? "speaking" : "idle"} headroom={.3} shadowColor="#1d625f" /></div></div>
    </section>

    <div className="mx-auto mt-8 grid max-w-5xl gap-6 lg:grid-cols-3">
      {LOCALES.map((locale, li) => {
        const lang = LOCALE_LABELS[locale];
        const list: VoiceRow[] = voices ? voicesFor(voices, lang.speech).map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang, local: v.localService })) : [];
        const active = voices ? pickVoice(lang.speech, voices)?.voiceURI ?? null : null;
        const isAuto = !chosen[locale];
        return <motion.section key={locale} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: li * .07, ease: [.23, 1, .32, 1] }} className="rounded-[28px] border border-[var(--line)] bg-white p-5 shadow-[var(--kids-shadow)]">
          <div className="flex items-baseline justify-between"><h2 className="text-2xl">{lang.name}</h2><span className="text-xs font-extrabold text-[var(--ink-soft)]">{voices ? t("voices.count", { n: list.length }) : ""}</span></div>
          <p className="mt-1 text-sm italic text-[var(--ink-soft)]">“{t(`voices.sample.${locale}`)}”</p>
          {!voices ? <p className="mt-4 text-sm font-semibold text-[var(--ink-soft)]">{t("voices.loading")}</p> : <ul className="mt-4 space-y-2">
            <li className={`rounded-2xl border-2 p-3 ${isAuto ? "border-[var(--studio)] bg-[var(--mint-wash)]" : "border-[var(--line)]"}`}>
              <div className="flex items-center justify-between gap-2"><div><p className="font-extrabold">{t("voices.auto")}</p><p className="text-xs font-semibold text-[var(--ink-soft)]">{t("voices.autoNote")}</p></div>{list.length > 0 && <button onClick={() => listen(locale, null)} className="chip-3d shrink-0 rounded-full border-2 border-[var(--line)] bg-white px-3 py-1.5 text-xs font-extrabold">▶ {t("voices.listen")}</button>}</div>
              {!isAuto && <button onClick={() => choose(locale, null)} className="mt-2 text-xs font-extrabold text-[var(--teal)] hover:underline">{t("voices.use")}</button>}
            </li>
            {list.length === 0 && <li className="rounded-2xl bg-[#fff4e8] p-3 text-sm"><p className="font-extrabold text-[#8a5a2b]">{t("voices.none", { lang: lang.name })}</p><p className="mt-1 text-xs leading-5 text-[#8a6a4b]">{t("voices.noneHelp")}</p></li>}
            {list.map((v) => {
              const inUse = active === v.uri && (!isAuto ? chosen[locale] === v.uri : true);
              return <li key={v.uri} className={`rounded-2xl border-2 p-3 transition-colors ${chosen[locale] === v.uri ? "border-[var(--studio)] bg-[var(--mint-wash)]" : "border-[var(--line)]"}`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0"><p className="truncate font-extrabold" title={v.name}>{v.name.replace(/^Microsoft |^Google /, "")}</p><p className="text-xs font-semibold text-[var(--ink-soft)]">{v.lang} · {v.local ? t("voices.local") : t("voices.online")}{inUse && isAuto ? ` · ${t("voices.inUse")}` : ""}</p></div>
                  <button onClick={() => listen(locale, voices?.find((x) => x.voiceURI === v.uri) ?? null)} aria-label={`${t("voices.listen")}: ${v.name}`} className={`chip-3d shrink-0 rounded-full border-2 px-3 py-1.5 text-xs font-extrabold ${playing === v.uri ? "border-[var(--studio)] bg-[var(--glow)]" : "border-[var(--line)] bg-white"}`}>{playing === v.uri ? <Sticker id="music" size={20} className="align-middle" /> : "▶"} {t("voices.listen")}</button>
                </div>
                {chosen[locale] === v.uri ? <p className="mt-2 text-xs font-extrabold text-[var(--studio-deep)]">✓ {t("voices.inUse")}</p> : <button onClick={() => choose(locale, v.uri)} className="mt-2 text-xs font-extrabold text-[var(--teal)] hover:underline">{t("voices.use")}</button>}
              </li>;
            })}
          </ul>}
        </motion.section>;
      })}
    </div>
  </main>;
}
