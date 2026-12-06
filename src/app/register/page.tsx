import { RoleSelection } from "@/components/registration/role-selection";
import Link from "next/link";

export default function RegisterPage() {
  return <main className="min-h-screen bg-[#fbf8f0] px-5 py-6 sm:px-8 sm:py-9"><div className="mx-auto max-w-5xl"><Link href="/" className="inline-flex items-center gap-2 text-lg font-black tracking-[-.08em]"><span className="grid size-9 place-items-center rounded-[13px] bg-[#f5c85d] text-sm tracking-normal">a</span>amigo</Link><RoleSelection /></div></main>;
}
