export type Adventure = { id: string; title: string; prompt: string; icon: string; tint: string; duration: string; detail: string; steps: string[] };
export function AdventureCard({ adventure, onSelect }: { adventure: Adventure; onSelect: (adventure: Adventure) => void }) {
  return <button onClick={() => onSelect(adventure)} className={`group chip-3d flex min-h-[176px] w-full flex-col items-start rounded-[28px] border-2 border-white/70 ${adventure.tint} p-5 text-left`}>
    <span className="grid size-14 place-items-center rounded-[20px] bg-white text-3xl shadow-[0_3px_0_rgba(20,60,62,.08)] transition-transform duration-300 [transition-timing-function:cubic-bezier(.3,1.6,.5,1)] group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:scale-110" aria-hidden="true">{adventure.icon}</span>
    <span className="mt-4 font-display text-xl">{adventure.title}</span>
    <span className="mt-1 flex w-full items-center justify-between text-sm font-semibold text-[#5d716c]"><span>{adventure.prompt}</span><span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-white/80 transition-transform group-hover:translate-x-1">›</span></span>
  </button>;
}
