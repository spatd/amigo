export type AmiMood = "happy" | "curious" | "excited" | "proud" | "supportive";
export type AmiState = "idle" | "greeting" | "curious" | "listening" | "thinking" | "happy" | "excited" | "proud" | "supportive" | "speaking";
type AmiMascotProps = { size?: "small" | "medium" | "large"; className?: string; mood?: AmiMood; state?: AmiState; assetSrc?: string; assetAlt?: string };

/**
 * Replaceable layered 2D character foundation. CSS can animate these separate
 * parts; the flat identity-reference PNG cannot. Swap this renderer for a Rive
 * state machine or a rigged GLB later without changing AmiState consumers.
 */
export function AmiMascot({ size = "medium", className = "", mood = "happy", state = "idle", assetSrc, assetAlt = "Ami, a friendly turquoise fantasy creature" }: AmiMascotProps) {
  const sizes = { small: "w-24", medium: "w-44", large: "w-64 md:w-80" };
  const expression = state === "idle" || state === "greeting" || state === "listening" || state === "thinking" || state === "speaking" ? mood : state;
  const moodLabel = { happy: "happy", curious: "curious", excited: "excited", proud: "proud", supportive: "supportive" }[expression];
  // assetSrc is retained for API compatibility, but flattened images are not
  // animated as if they had character joints. The layered Ami keeps identity
  // consistent and exposes real parts to the state animations below.
  void assetSrc;
  void assetAlt;
  return <div className={`ami ami-state-${state} ${sizes[size]} ${className}`} role="img" aria-label={`Ami, a ${moodLabel} turquoise friend`}>
    <span className="ami-demo-indicator" aria-hidden="true">DEMO ART</span>
    <span className="ami-ground-shadow" aria-hidden="true" />
    <span className={`ami-creature ami-mood-${expression}`} aria-hidden="true">
      <span className="ami-antenna ami-antenna-back"><span className="ami-antenna-tip" /></span>
      <span className="ami-antenna ami-antenna-front"><span className="ami-antenna-tip" /></span>
      <span className="ami-arm ami-arm-left"><span /></span>
      <span className="ami-arm ami-arm-right"><span /></span>
      <span className="ami-foot ami-foot-left" />
      <span className="ami-foot ami-foot-right" />
      <span className="ami-body">
        <span className="ami-back-shade" />
        <span className="ami-light-patch" />
        <span className="ami-body-glint" />
        <span className="ami-belly" />
        <span className="ami-face">
          <span className="ami-brow ami-brow-left" />
          <span className="ami-brow ami-brow-right" />
          <span className="ami-eye ami-eye-left"><span className="ami-pupil"><i /></span></span>
          <span className="ami-eye ami-eye-right"><span className="ami-pupil"><i /></span></span>
          <span className="ami-cheek ami-cheek-left" />
          <span className="ami-cheek ami-cheek-right" />
          <span className="ami-mouth" />
        </span>
        <span className="ami-chest-star">✦</span>
      </span>
    </span>
  </div>;
}

