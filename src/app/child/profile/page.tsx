"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { Card } from "@/components/ui/card";
import { CountUp } from "@/components/ui/count-up";
import { useI18n } from "@/lib/i18n/provider";
import { Glyph, Sticker } from "@/components/stickers/sticker";

export default function ChildProfilePage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  if (!ready) return <div className="animate-pulse rounded-3xl bg-white p-10" />;
  if (!child) return <div className="rounded-[30px] bg-[var(--mint-wash)] p-8 text-center"><AmiMascot size="small" className="mx-auto w-24" mood="curious" /><p className="mt-4 font-bold">{t("prof.connect")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-4 inline-flex min-h-11 items-center rounded-full px-5">{t("road.connectCta")}</Link></div>;
  const links = [["/child/skills", "🧩", "prof.skills"], ["/child/learning-preferences", "🎛️", "prof.prefs"], ["/voices", "🔈", "prof.voice"]] as const;
  return <div className="mx-auto max-w-2xl">
    <p className="text-sm font-bold text-[#759086]">{t("prof.eyebrow")}</p>
    <h1 className="mt-1 text-3xl">{t("prof.title")} <Sticker id="heart" size={34} motion="float" className="align-middle" /></h1>
    <Card className="mt-6 flex items-center gap-5 bg-[var(--mint-wash)] p-6"><AmiMascot size="small" className="w-20" /><div><p className="text-sm font-bold text-[#678177]">{t("prof.name")}</p><p className="mt-1 font-display text-3xl">{child.name}</p><p className="mt-1 text-sm text-[#617574]">{t("prof.connected")} ✓</p></div></Card>
    <section className="mt-5 grid gap-4 sm:grid-cols-2"><Card className="bg-[#fff0d1]"><p className="text-sm text-[#796741]">{t("prof.wins")}</p><p className="mt-2 font-display text-4xl"><CountUp to={child.completedAdventureIds.length} /></p><p className="text-sm text-[#796741]">{t("prof.winsUnit")}</p></Card><Card className="bg-[#fbe7df]"><p className="text-sm text-[#8e6255]">{t("prof.coins")}</p><p className="mt-2 font-display text-4xl"><CountUp to={child.coins} /></p><p className="text-sm text-[#8e6255]">{t("prof.coinsUnit")}</p></Card></section>
    <ul className="mt-5 grid gap-3 sm:grid-cols-3">{links.map(([href, icon, key], i) => <motion.li key={href} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + i * .05 }}><Link href={href} className="chip-3d flex min-h-16 items-center gap-3 rounded-[20px] border-2 border-[var(--line)] bg-white px-4 font-extrabold"><Glyph e={icon} size={40} />{t(key)}</Link></motion.li>)}</ul>
    <p className="mt-5 rounded-2xl bg-white p-4 text-xs leading-5 text-[#78847c]">{t("prof.note")}</p>
  </div>;
}
