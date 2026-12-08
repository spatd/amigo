import Link from "next/link";
import { RoleSelection } from "@/components/registration/role-selection";
import { Wordmark } from "@/components/brand/wordmark";
import { LanguageSwitch } from "@/components/ui/language-switch";

export default function RegisterPage() {
  return <main className="min-h-screen bg-[var(--paper)] px-5 py-6 sm:px-8 sm:py-9"><div className="mx-auto max-w-5xl"><div className="flex items-center justify-between"><Link href="/" aria-label="AMIGO home"><Wordmark /></Link><LanguageSwitch id="register-lang" /></div><RoleSelection /></div></main>;
}
