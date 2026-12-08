import { RoleSelection } from "@/components/registration/role-selection";
import { Wordmark } from "@/components/brand/wordmark";
import Link from "next/link";

export default function RegisterPage() {
  return <main className="min-h-screen bg-[var(--paper)] px-5 py-6 sm:px-8 sm:py-9"><div className="mx-auto max-w-5xl"><Link href="/" aria-label="AMIGO home"><Wordmark /></Link><RoleSelection /></div></main>;
}
