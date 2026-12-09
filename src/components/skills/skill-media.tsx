import type { SkillMedia as SkillMediaData } from "@/lib/skills/types";
import { Glyph } from "@/components/stickers/sticker";

export function SkillMedia({ media, title, large = false, shortText = false }: { media: SkillMediaData; title: string; large?: boolean; shortText?: boolean }) {
  return <div className={`grid place-items-center rounded-[26px] bg-gradient-to-br from-[#e3f4e9] to-[#fff0d3] p-5 text-center ${large ? "min-h-72 sm:min-h-80" : "min-h-56 sm:min-h-64"}`} aria-label={`Illustration: ${title}`}>
    <div><div aria-hidden="true" className="grid place-items-center"><Glyph e={media.illustration} size={large ? 150 : 120} motion="float" /></div><p className={`mx-auto mt-4 max-w-sm font-semibold leading-relaxed text-[#41695e] ${shortText ? "text-sm sm:text-base" : "text-base sm:text-lg"}`}>{media.explanation}</p></div>
    {media.video && <video controls className="mt-4 max-h-64 w-full rounded-2xl" src={media.video} />}
    {media.narration && <audio controls className="mt-3 w-full" src={media.narration} aria-label={`Listen to ${title}`} />}
  </div>;
}
