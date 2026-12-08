"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AmiMascot } from "@/components/kids/ami-mascot";
import { useI18n } from "@/lib/i18n/provider";

export function RoleSelection() {
  const { t } = useI18n();
  const [role, setRole] = useState<"parent" | null>(null);
  const router = useRouter();
  const card = (i: number) => ({ initial: { opacity: 0, y: 20 }, animate: { opacity: 1, y: 0 }, transition: { delay: .1 + i * .08, duration: .45, ease: [.23, 1, .32, 1] as const } });
  return <section className="mx-auto max-w-4xl pb-12 pt-8 sm:pt-12">
    <Link href="/" className="inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-[#617574] hover:bg-white">← {t("register.back")}</Link>
    <AnimatePresence mode="wait">
      {!role ? <motion.div key="roles" exit={{ opacity: 0, x: -20 }} transition={{ duration: .2 }}>
        <div className="mx-auto mt-7 max-w-2xl text-center"><h1 className="text-4xl sm:text-6xl">{t("register.title")}</h1><p className="mx-auto mt-4 max-w-lg leading-7 text-[#617574]">{t("register.lead")}</p></div>
        <div className="mt-9 grid gap-4 md:grid-cols-2">
          <motion.article {...card(0)} className="flex flex-col rounded-[30px] border border-[#e9e5d9] bg-white p-6 shadow-[0_12px_35px_rgba(24,51,52,.05)] sm:p-8"><div className="grid size-16 place-items-center rounded-[22px] bg-[#fff0d1] text-4xl" aria-hidden="true">💛</div><h2 className="mt-6 text-2xl">{t("register.parent.title")}</h2><p className="mt-2 min-h-14 leading-6 text-[#617574]">{t("register.parent.body")}</p><button onClick={() => setRole("parent")} className="btn-3d btn-teal mt-6 min-h-12 rounded-full px-5 text-sm">{t("register.parent.cta")}</button></motion.article>
          <motion.article {...card(1)} className="relative flex flex-col overflow-hidden rounded-[30px] border border-[#dcece1] bg-[var(--mint-wash)] p-6 sm:p-8"><AmiMascot size="small" className="w-16 shadow-[0_3px_0_rgba(20,60,62,.1)]" /><h2 className="mt-6 text-2xl">{t("register.child.title")}</h2><p className="mt-2 min-h-14 leading-6 text-[#526f67]">{t("register.child.body")}</p><button onClick={() => router.push("/child/connect")} className="btn-3d btn-glow mt-6 min-h-12 rounded-full px-5 text-sm">{t("register.child.cta")}</button></motion.article>
        </div>
        <p className="mt-6 text-center text-xs text-[#8b9690]">{t("register.note")}</p>
      </motion.div> : <motion.div key="form" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .3, ease: [.23, 1, .32, 1] }}><ParentDemoForm onBack={() => setRole(null)} /></motion.div>}
    </AnimatePresence>
  </section>;
}

function ParentDemoForm({ onBack }: { onBack: () => void }) {
  const { t } = useI18n();
  const field = "mt-2 min-h-12 w-full rounded-2xl border border-[#e3e5dc] bg-[#f7f6f1] px-4 font-normal";
  return <div className="mx-auto mt-8 max-w-xl rounded-[30px] border border-[#e9e5d9] bg-white p-6 shadow-[0_12px_35px_rgba(24,51,52,.05)] sm:p-9">
    <button onClick={onBack} className="min-h-10 rounded-full px-3 text-sm font-semibold text-[#617574] hover:bg-[#f4f3ea]">← {t("pform.back")}</button>
    <p className="mt-7 text-sm font-bold text-[#66837a]">{t("pform.eyebrow")}</p>
    <h1 className="mt-1 text-3xl">{t("pform.title")}</h1>
    <p className="mt-3 leading-6 text-[#617574]">{t("pform.lead")}</p>
    <div className="mt-7 space-y-4">
      <label className="block text-sm font-semibold text-[#76827c]">{t("pform.name")}<input disabled placeholder={t("pform.namePh")} className={field} /></label>
      <label className="block text-sm font-semibold text-[#76827c]">{t("pform.email")}<input disabled placeholder={t("pform.emailPh")} className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-semibold text-[#76827c]">{t("pform.password")}<input disabled type="password" placeholder={t("pform.passwordPh")} className={field} /></label><label className="block text-sm font-semibold text-[#76827c]">{t("pform.confirm")}<input disabled type="password" placeholder={t("pform.confirmPh")} className={field} /></label></div>
    </div>
    <Link href="/parent" className="btn-3d btn-teal mt-5 flex min-h-12 items-center justify-center rounded-full">{t("pform.cta")}</Link>
    <p className="mt-4 text-center text-xs text-[#8b9690]">{t("pform.note")}</p>
  </div>;
}
