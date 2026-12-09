"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Card } from "@/components/ui/card";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";
import { Glyph, Sticker } from "@/components/stickers/sticker";

const items = [["wash-hands", "🧼"], ["brush-teeth", "🪥"], ["tidy-room", "🧹"]] as const;

export default function GoalsPage() {
  const { t } = useI18n();
  return <div>
    <Link href="/kids" className="inline-flex min-h-11 items-center rounded-full px-3 text-sm font-bold text-[#57746b] hover:bg-white">← {t("goals.back")}</Link>
    <p className="mt-5 text-sm font-semibold text-[#61817a]">{t("goals.eyebrow")}</p>
    <h1 className="mt-1 text-3xl">{t("goals.title")} <Sticker id="sprout" size={36} motion="float" className="align-middle" /></h1>
    <div className="mt-6 grid gap-4 sm:grid-cols-3">{items.map(([id, emoji], i) => <motion.div key={id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06, ease: [.23, 1, .32, 1] }}>
      <Card className="flex h-full flex-col bg-white"><Glyph e={emoji} size={64} motion="float" /><h2 className="mt-3 text-xl">{t(`task.${id}` as MessageKey)}</h2><p className="mt-1 flex-1 text-sm text-[#617574]">{t(`task.${id}.d` as MessageKey)}</p><Link href={`/kids?open=${id}`} className="btn-3d btn-teal mt-5 inline-flex min-h-11 items-center justify-center rounded-full px-5 text-sm">{t("goals.choose")}</Link></Card>
    </motion.div>)}</div>
    <p className="mt-5 text-xs text-[#84908b]">{t("goals.note")}</p>
  </div>;
}
