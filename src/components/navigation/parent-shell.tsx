import { ParentNav } from "@/components/navigation/parent-nav";
export function ParentShell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen md:flex"><ParentNav /><div className="min-w-0 flex-1"><header className="flex items-center justify-between border-b border-[#e6e8de] bg-[#fbf8f0] px-6 py-4 md:px-10"><span className="text-xs font-semibold text-[#617574]">PARENT SPACE · DEMO</span><span className="grid size-10 place-items-center rounded-full bg-[#dff3e9] text-sm font-bold">J</span></header><main className="mx-auto max-w-6xl px-5 py-9 md:px-10 md:py-12">{children}</main></div></div>;
}
