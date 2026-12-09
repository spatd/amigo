import Image from "next/image";
import { Ami3D, type AmiUtterance } from "@/components/ami/ami-3d";
import type { AmiCue } from "@/components/ami/actions";
import type { AmiOutfit } from "@/components/ami/ami-scene";

export type AmiMood = "happy" | "curious" | "excited" | "proud" | "supportive";
export type AmiState = "idle" | "greeting" | "curious" | "listening" | "thinking" | "happy" | "excited" | "proud" | "supportive" | "speaking";
type AmiMascotProps = {
  size?: "small" | "medium" | "large";
  className?: string;
  mood?: AmiMood;
  state?: AmiState;
  talking?: boolean;
  utterance?: AmiUtterance;
  cue?: AmiCue;
  outfit?: AmiOutfit;
  interactive?: boolean;
  onTap?: () => void;
  shadowColor?: string;
  headroom?: number;
  assetSrc?: string;
  assetAlt?: string;
};

/**
 * Ami everywhere in the product. Medium and large sizes render the code-built
 * 3D Ami (animated states, voice-driven mouth); the small size is a still
 * portrait so lists and buttons stay light.
 */
export function AmiMascot({ size = "medium", className = "", mood = "happy", state = "idle", talking, utterance, cue, outfit, interactive, onTap, shadowColor, headroom, assetSrc = "/assets/ami/ami-reference.png", assetAlt }: AmiMascotProps) {
  const label = assetAlt ?? `Ami, a ${state === "idle" ? mood : state} mint friend with glowing antennae`;
  if (size === "small") {
    return <span className={`relative block aspect-square overflow-hidden rounded-[30%] ${className}`}>
      <Image src={assetSrc} alt={label} fill sizes="96px" className="scale-[1.55] object-cover object-[50%_48%]" />
    </span>;
  }
  const sizes = { medium: "w-44", large: "w-64 md:w-80" };
  return <Ami3D className={`aspect-square ${sizes[size]} ${className}`} state={state} talking={talking} utterance={utterance} cue={cue} outfit={outfit} interactive={interactive} onTap={onTap} shadowColor={shadowColor} headroom={headroom} label={label} />;
}
