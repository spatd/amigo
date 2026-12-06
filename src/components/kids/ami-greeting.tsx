"use client";
import { useState } from "react";
import { AmiMascot } from "@/components/kids/ami-mascot";

const greetings = ["Hey! Ready for a little adventure?", "What would you like to explore today?", "Want to try something new?"];
export function AmiGreeting() {
  const [greeting, setGreeting] = useState(0);
  return <section className="relative overflow-hidden rounded-[34px] bg-[#dff3e9] px-6 py-7 sm:px-9 sm:py-9 lg:px-12" aria-label="Ami says hello">
    <div className="relative z-[1] max-w-[58%] sm:max-w-[60%] lg:max-w-[55%]"><span className="inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1.5 text-xs font-bold text-[#38736b]"><span className="size-2 rounded-full bg-[#f5c85d]"/>YOUR LITTLE CORNER</span><h1 className="mt-5 text-3xl font-bold leading-[1.08] tracking-[-.04em] sm:text-4xl lg:text-5xl">Hi, Maya! <span className="whitespace-nowrap">I’m Ami.</span></h1><p className="mt-4 max-w-sm text-base leading-7 text-[#466d67] sm:text-lg">{greetings[greeting]}</p><button onClick={() => setGreeting((greeting + 1) % greetings.length)} className="mt-6 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#167f78] px-5 text-sm font-bold text-white shadow-[0_7px_16px_rgba(22,127,120,.2)] transition hover:-translate-y-0.5 hover:bg-[#116a64] active:translate-y-0">Let’s explore <span aria-hidden="true">↗</span></button></div>
    <div className="pointer-events-none absolute -right-7 bottom-0 top-0 flex w-[52%] items-end justify-center sm:right-2 sm:w-[43%]"><div className="absolute bottom-5 right-[17%] size-44 rounded-full bg-[#c9eadb] sm:size-56"/><span className="absolute right-[13%] top-[24%] text-2xl text-[#f5c85d]">✦</span><span className="absolute right-[70%] top-[37%] text-lg text-[#f47f67]">✧</span><AmiMascot size="large" className="relative z-[1] max-h-[260px] w-auto max-w-full sm:max-h-[305px]" /></div>
  </section>;
}
