import type { SkillProgress } from "./types";

export function recommendPractice(attempts: SkillProgress[]) {
  if (!attempts.length) return null;
  const last = [...attempts].sort((a, b) => b.startedAt.localeCompare(a.startedAt))[0];
  const otherContext = ["School", "Walk", "Short trip"].find((context) => !attempts.some((item) => item.outing === context));
  if (otherContext) return { outing: otherContext, support: undefined, text: `Want to try packing for a ${otherContext.toLowerCase()}?` };
  const used = Object.values(last.supportByStep);
  const preferred = used.length ? Math.round(used.reduce((a, b) => a + b, 0) / used.length) : undefined;
  if (preferred) return { outing: last.outing, support: preferred, text: `Last time you chose ${["full demonstrations", "visual guidance", "small hints", "an independent try"][preferred - 1]}. Would you like that support again?` };
  return { outing: last.outing, support: undefined, text: `Would you like to practice packing for ${last.outing.toLowerCase()} again?` };
}
