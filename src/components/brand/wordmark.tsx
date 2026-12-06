export function Wordmark({ light = false }: { light?: boolean }) {
  return <span className={`inline-flex items-center gap-2 text-xl font-black tracking-[-.08em] ${light ? "text-white" : "text-[#183334]"}`}><span className="grid size-8 place-items-center rounded-[11px] bg-[#f5c85d] text-sm tracking-normal">a</span>amigo<span className="sr-only"> — growing at your own pace</span></span>;
}
