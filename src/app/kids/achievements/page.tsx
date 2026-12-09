"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";
import { Sticker } from "@/components/stickers/sticker";

export default function KidsAchievementsPage() {
  const { t } = useI18n();
  const [note, setNote] = useState(false);
  return <div>
    <Link href="/kids" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[#57746b] hover:bg-white">← {t("goals.back")}</Link>
    <p className="mt-5 text-sm font-semibold text-[#61817a]">{t("wins.eyebrow")}</p>
    <h1 className="mt-1 text-3xl">{t("wins.title")} <Sticker id="trophy" size={38} motion="float" className="align-middle" /></h1>
    <Card className="mt-6 max-w-xl bg-[#fff1d2]">
      <motion.span className="inline-block text-4xl" animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.15, 1] }} transition={{ duration: 1.2, repeat: Infinity, repeatDelay: 2.5 }}><Sticker id="sparkles" size={36} /></motion.span>
      <h2 className="mt-3 text-xl">{t("wins.item")}</h2>
      <p className="mt-2 text-sm text-[#617574]">{t("wins.itemNote")}</p>
      <button onClick={() => setNote(true)} className="chip-3d mt-5 min-h-11 rounded-full border-2 border-white bg-white px-5 text-sm font-bold">{t("wins.shared")} <Sticker id="heart" size={22} className="align-middle" /></button>
      <AnimatePresence>{note && <motion.p role="status" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 text-sm font-semibold text-[#6b5a2c]">{t("wins.sharedNote")}</motion.p>}</AnimatePresence>
    </Card>
    <p className="mt-4 text-xs text-[#84908b]">{t("wins.foot")}</p>
  </div>;
}
