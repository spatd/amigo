"use client";

import { STICKER_IDS } from "@/lib/stickers/available";
import { stickerFor } from "@/lib/stickers/emoji";

export { stickerFor };

export const REWARD_STICKERS = ["teddy", "toy-car", "dino", "park", "cinema", "ice-cream", "book", "bike", "zoo", "pizza", "game-time", "swimming", "balloon", "rocket", "ball", "crayons", "palette", "puzzle"];
export const TASK_STICKERS = ["dishes", "pet-bowl", "trash-bin", "reading", "cooking", "bedtime", "toy-box", "hug", "groceries", "water-plant", "make-bed", "laundry", "pencil", "notebook", "tree", "drop"];

/** Until a newer sticker is generated, show the closest existing one. */
const ALIAS: Record<string, string> = {
  party: "gift", leaf: "water-plant", footprints: "shoes", speech: "ask-help", repeat: "unit-clean", speaker: "headphones", picture: "book", map: "park",
  sliders: "headphones", puzzle: "toy-box", heart: "hug", sparkles: "star", globe: "park", sprout: "water-plant", pin: "park", sun: "star", daisy: "flower",
  bulb: "star", lock: "chest", music: "headphones", palette: "book", wave: "ask-help", clap: "ask-help", "hands-up": "ask-help", point: "ask-help",
  thought: "hug", swirl: "star", check: "star", coat: "get-dressed", compass: "park", tree: "park", strawberry: "apple", kiwi: "apple", pencil: "pack-backpack",
  drop: "water-plant", notebook: "book", magnifier: "reading", trophy: "chest", medal: "star", rainbow: "park", balloon: "party-hat", hourglass: "bedtime",
  cloud: "unit-clean", rocket: "toy-car", ball: "toy-box", crayons: "book", camera: "cinema", chair: "make-bed",
};

type Motion = "none" | "float" | "pop";

/**
 * An illustrated sticker from /public/stickers. It wiggles when its button or
 * link is hovered; `motion="float"` makes it bob gently, `"pop"` springs it in.
 */
export function Sticker({ id, size = 48, className = "", alt = "", motion = "none" }: { id: string; size?: number; className?: string; alt?: string; motion?: Motion }) {
  const src = STICKER_IDS.has(id) ? id : STICKER_IDS.has(ALIAS[id] ?? "") ? ALIAS[id] : "star";
  const anim = motion === "float" ? "sticker-float" : motion === "pop" ? "sticker-pop" : "";
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/stickers/${src}.webp`} alt={alt} aria-hidden={alt ? undefined : true} width={size} height={size} draggable={false} loading="lazy" decoding="async"
    className={`sticker inline-block shrink-0 select-none object-contain drop-shadow-[0_4px_6px_rgba(30,60,55,.16)] ${anim} ${className}`} style={{ width: size, height: size }} />;
}

/** Drop-in replacement for an emoji glyph: renders the matching sticker. */
export function Glyph({ e, size = 28, className = "", motion }: { e: string | undefined; size?: number; className?: string; motion?: Motion }) {
  return <Sticker id={stickerFor(e)} size={size} className={className} motion={motion} />;
}
