"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { AmiRoom } from "@/components/pet/ami-room";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { Sticker } from "@/components/stickers/sticker";
import { doneToday } from "@/lib/demo/family-store";
import { ALL_TASKS } from "@/lib/tasks/catalog";
import { useI18n } from "@/lib/i18n/provider";

export default function ChildHomePage() {
  const { t } = useI18n();
  const { family, ready } = useDemoFamily();
  const child = family.children.find((item) => item.id === family.activeChildId && item.connected);
  if (!ready) return <div className="min-h-80 animate-pulse rounded-[36px] bg-[#e5f4eb] p-10"><div className="h-8 w-48 rounded bg-white/70" /></div>;
  if (!child) return <section className="mx-auto max-w-xl rounded-[36px] bg-[var(--mint-wash)] p-7 text-center shadow-[var(--kids-shadow)] sm:p-10"><AmiMascot size="medium" className="mx-auto w-52" mood="curious" state="greeting" /><p className="mt-2 text-sm font-bold text-[#608077]">{t("chome.waitEyebrow")}</p><h1 className="mt-1 text-3xl">{t("chome.waitTitle")}</h1><p className="mt-2 text-[#526f67]">{t("chome.waitLead")}</p><Link href="/child/connect" className="btn-3d btn-teal mt-5 inline-flex min-h-12 items-center rounded-full px-6">{t("chome.waitCta")}</Link></section>;

  const todayDone = ALL_TASKS.filter((tk) => doneToday(child, tk.id)).length + (family.customTasks ?? []).filter((ct) => (family.claims ?? []).some((c) => c.childId === child.id && c.taskId === ct.id && c.status !== "rejected" && c.at.slice(0, 10) === new Date().toISOString().slice(0, 10))).length;
  const card = (i: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: .2 + i * .06, duration: .45, ease: [.23, 1, .32, 1] as const } });

  return <div className="space-y-5 pb-3">
    <motion.h1 className="sr-only">{t("pet.title", { name: child.name })}</motion.h1>
    <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
      <div className="min-w-0"><AmiRoom /></div>
      <aside className="space-y-4">
        <motion.div {...card(0)}><Link href="/child/adventures" className="group kids-surface flex items-center gap-4 rounded-[28px] bg-[#fff0d1] p-5">
          <Sticker id="unit-ready" size={64} className="transition-transform group-hover:-rotate-6 group-hover:scale-110" />
          <div><p className="text-sm font-bold text-[#816b3d]">{t("pet.side.tasksEyebrow")}</p><h2 className="text-xl">{t("pet.side.tasks")}</h2><p className="text-sm text-[#6d6958]">{t("pet.side.tasksLead", { n: todayDone })}</p></div>
        </Link></motion.div>
        <motion.div {...card(1)}><Link href="/child/rewards?tab=ami" className="group kids-surface flex items-center gap-4 rounded-[28px] bg-[#efe9fb] p-5">
          <Sticker id="party-hat" size={64} className="transition-transform group-hover:rotate-6 group-hover:scale-110" />
          <div><p className="text-sm font-bold text-[#6a5a9a]">{t("pet.side.shopEyebrow")}</p><h2 className="text-xl">{t("pet.side.shop")}</h2><p className="text-sm text-[#625d78]">{t("pet.side.shopLead")}</p></div>
        </Link></motion.div>
        <motion.div {...card(2)}><Link href="/child/rewards?tab=real" className="group kids-surface flex items-center gap-4 rounded-[28px] bg-[#fbe7df] p-5">
          <Sticker id="gift" size={64} className="transition-transform group-hover:-rotate-6 group-hover:scale-110" />
          <div><p className="text-sm font-bold text-[#95695c]">{t("chome.rewardsEyebrow")}</p><h2 className="text-xl">{t("pet.side.real")}</h2><p className="text-sm text-[#765d55]">{t("pet.side.realLead")}</p></div>
        </Link></motion.div>
      </aside>
    </div>
  </div>;
}
