"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { signIn, signUp, type AuthError } from "@/lib/demo/parent-auth";
import { useI18n } from "@/lib/i18n/provider";
import type { MessageKey } from "@/lib/i18n/messages";

const field = "mt-2 min-h-12 w-full rounded-2xl border-2 border-[#e3e5dc] bg-white px-4 font-semibold outline-none transition-colors focus:border-[var(--teal)]";

/** Parent sign-up or sign-in. On success the parent lands in their space. */
export function AuthForm({ mode, onBack }: { mode: "signup" | "signin"; onBack?: () => void }) {
  const { t } = useI18n();
  const router = useRouter();
  const [error, setError] = useState<AuthError | "mismatch" | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const email = String(d.get("email") ?? ""), password = String(d.get("password") ?? "");
    setError(null);
    if (mode === "signup" && password !== String(d.get("confirm") ?? "")) { setError("mismatch"); return; }
    setBusy(true);
    const err = mode === "signup"
      ? await signUp(String(d.get("name") ?? ""), email, password, [t("auth.starter1"), t("auth.starter2"), t("auth.starter3"), t("auth.starter4")])
      : await signIn(email, password);
    setBusy(false);
    if (err) { setError(err); return; }
    router.push("/parent");
  }

  const signup = mode === "signup";
  return <div className="mx-auto mt-8 max-w-xl rounded-[30px] border border-[#e9e5d9] bg-white p-6 shadow-[0_12px_35px_rgba(24,51,52,.05)] sm:p-9">
    {onBack && <button type="button" onClick={onBack} className="min-h-10 rounded-full px-3 text-sm font-semibold text-[#617574] hover:bg-[#f4f3ea]">← {t("pform.back")}</button>}
    <h1 className="mt-4 text-3xl">{signup ? t("auth.registerTitle") : t("auth.signInTitle")}</h1>
    <p className="mt-2 leading-6 text-[#617574]">{signup ? t("auth.registerLead") : t("auth.signInLead")}</p>
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      {signup && <label className="block text-sm font-bold text-[#4c6560]">{t("auth.name")}<input name="name" autoComplete="name" required maxLength={60} placeholder={t("auth.namePh")} className={field} /></label>}
      <label className="block text-sm font-bold text-[#4c6560]">{t("auth.email")}<input name="email" type="email" autoComplete="email" required placeholder={t("auth.emailPh")} className={field} /></label>
      <div className={signup ? "grid gap-4 sm:grid-cols-2" : ""}>
        <label className="block text-sm font-bold text-[#4c6560]">{t("auth.password")}<input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} required minLength={8} placeholder={t("auth.passwordPh")} className={field} /></label>
        {signup && <label className="block text-sm font-bold text-[#4c6560]">{t("auth.confirm")}<input name="confirm" type="password" autoComplete="new-password" required placeholder={t("auth.confirmPh")} className={field} /></label>}
      </div>
      <AnimatePresence>{error && <motion.p role="alert" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }} exit={{ opacity: 0 }} className="rounded-xl bg-[#fff0e9] px-3 py-2 text-sm font-semibold text-[#a94f3c]">{t(`auth.err.${error}` as MessageKey)}</motion.p>}</AnimatePresence>
      <button disabled={busy} className="btn-3d btn-teal flex min-h-12 w-full items-center justify-center rounded-full disabled:opacity-60">{busy ? (signup ? t("auth.creating") : t("auth.signingIn")) : (signup ? t("auth.create") : t("auth.signIn"))}</button>
    </form>
    <p className="mt-5 text-center text-sm text-[#617574]">{signup ? t("auth.haveAccount") : t("auth.noAccount")} <Link href={signup ? "/login" : "/register?role=parent"} className="font-extrabold text-[var(--teal)] hover:underline">{signup ? t("auth.signIn") : t("auth.signUp")}</Link></p>
    <p className="mt-4 text-center text-xs text-[#8b9690]">{t("auth.demoNote")}</p>
  </div>;
}
