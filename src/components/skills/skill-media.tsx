import type { SkillMedia as SkillMediaData } from "@/lib/skills/types";
import { Glyph } from "@/components/stickers/sticker";

export function SkillMedia({ media, title, large = false, shortText = false }: { media: SkillMediaData; title: string; large?: boolean; shortText?: boolean }) {
  return <div className="overflow-hidden rounded-[26px] bg-gradient-to-br from-[#e3f4e9] to-[#fff0d3] text-center" aria-label={`Illustration: ${title}`}>
    {media.video ? <div className="relative aspect-video w-full">
      <video src={media.video} poster={media.video.replace(/\.mp4$/, ".webp")} muted loop playsInline autoPlay preload="metadata" className="absolute inset-0 size-full object-cover" aria-hidden="true" />
      <span className="absolute left-3 top-3 grid size-14 place-items-center rounded-2xl bg-white/85 shadow-sm"><Glyph e={media.illustration} size={44} /></span>
    </div> : <div className={`grid place-items-center p-5 ${large ? "min-h-72 sm:min-h-80" : "min-h-56 sm:min-h-64"}`}><Glyph e={media.illustration} size={large ? 150 : 120} motion="float" /></div>}
    <p className={`mx-auto max-w-sm p-4 font-semibold leading-relaxed text-[#41695e] ${shortText ? "text-sm sm:text-base" : "text-base sm:text-lg"}`}>{media.explanation}</p>
    {media.narration && <audio controls className="mx-4 mb-4 w-[calc(100%-2rem)]" src={media.narration} aria-label={`Listen to ${title}`} />}
  </div>;
}
