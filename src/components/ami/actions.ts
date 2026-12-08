/** One-shot moves Ami can perform, used to react during lessons. */
export type AmiAction = "wave" | "clap" | "cheer" | "point" | "think" | "dance" | "twirl" | "nod" | "shake" | "sleepy";
export const AMI_ACTIONS: AmiAction[] = ["wave", "clap", "cheer", "point", "think", "nod", "shake", "dance", "twirl", "sleepy"];
export type AmiCue = { id: number; name: AmiAction };
