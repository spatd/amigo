import type { AccessibilityPreferences, AdaptiveLearningProfile, LearningPreferences, ObservedLearningPatterns, SkillProgress } from "./types";

export const LEARNING_PROFILE_KEY = "amigo.learning-profile.v1";
export const defaultLearningPreferences: LearningPreferences = { pictures: true, shortInstructions: false, audioExplanations: false, videoDemonstrations: false, oneStepAtATime: true, previewWholeSequence: false, repeatInstructions: true, extraTime: false };
export const defaultAccessibilityPreferences: AccessibilityPreferences = { textSize: "standard", instructionDensity: "concise", reducedMotion: false, sound: "controls", highContrast: false };
const emptyObserved: ObservedLearningPatterns = { visualHintRequests: 0, stepVisits: {}, supportChoices: {} };

function parsePreferences(value: unknown): LearningPreferences {
  if (!value || typeof value !== "object") return { ...defaultLearningPreferences };
  const item = value as Record<string, unknown>;
  return Object.fromEntries(Object.keys(defaultLearningPreferences).map((key) => [key, typeof item[key] === "boolean" ? item[key] : defaultLearningPreferences[key as keyof LearningPreferences]])) as unknown as LearningPreferences;
}
function parseAccessibility(value: unknown): AccessibilityPreferences {
  if (!value || typeof value !== "object") return { ...defaultAccessibilityPreferences };
  const item = value as Record<string, unknown>;
  return { textSize: item.textSize === "large" ? "large" : "standard", instructionDensity: item.instructionDensity === "detailed" ? "detailed" : "concise", reducedMotion: typeof item.reducedMotion === "boolean" ? item.reducedMotion : false, sound: item.sound === "off" ? "off" : "controls", highContrast: typeof item.highContrast === "boolean" ? item.highContrast : false };
}
function parseObserved(value: unknown): ObservedLearningPatterns {
  if (!value || typeof value !== "object") return { ...emptyObserved };
  const item = value as Record<string, unknown>;
  const counts = (record: unknown): Record<string, number> => record && typeof record === "object" ? Object.fromEntries(Object.entries(record).flatMap(([key, number]) => Number.isFinite(number) && Number(number) >= 0 ? [[key, Number(number)]] : [])) : {};
  return { visualHintRequests: Number.isFinite(item.visualHintRequests) && Number(item.visualHintRequests) >= 0 ? Number(item.visualHintRequests) : 0, stepVisits: counts(item.stepVisits), supportChoices: counts(item.supportChoices), updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : undefined };
}
export function normalizeProfile(value: unknown): AdaptiveLearningProfile {
  const item = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return { version: 1, explicit: parsePreferences(item.explicit), accessibility: parseAccessibility(item.accessibility), observed: parseObserved(item.observed), updatedAt: typeof item.updatedAt === "string" ? item.updatedAt : new Date(0).toISOString() };
}
export function readLearningProfile(storage: Pick<Storage, "getItem" | "setItem">): AdaptiveLearningProfile {
  let parsed: unknown;
  try { parsed = JSON.parse(storage.getItem(LEARNING_PROFILE_KEY) ?? "null") as unknown; } catch { parsed = null; }
  const profile = normalizeProfile(parsed);
  try { storage.setItem(LEARNING_PROFILE_KEY, JSON.stringify(profile)); } catch { /* Defaults remain available for this visit. */ }
  return profile;
}
export function saveExplicitPreferences(storage: Pick<Storage, "getItem" | "setItem">, explicit: LearningPreferences, accessibility: AccessibilityPreferences): AdaptiveLearningProfile {
  const current = readLearningProfile(storage);
  const next: AdaptiveLearningProfile = { ...current, explicit, accessibility, updatedAt: new Date().toISOString() };
  storage.setItem(LEARNING_PROFILE_KEY, JSON.stringify(next));
  return next;
}
export function inferLearningPatterns(attempts: SkillProgress[]): ObservedLearningPatterns {
  return attempts.reduce<ObservedLearningPatterns>((patterns, attempt) => {
    if (attempt.helpRequests > 0 && Object.values(attempt.supportByStep).some((level) => level === 2)) patterns.visualHintRequests += attempt.helpRequests;
    for (const step of attempt.stepsVisited) patterns.stepVisits[step] = (patterns.stepVisits[step] ?? 0) + 1;
    for (const level of Object.values(attempt.supportByStep)) patterns.supportChoices[String(level)] = (patterns.supportChoices[String(level)] ?? 0) + 1;
    patterns.updatedAt = attempt.completedAt ?? attempt.startedAt;
    return patterns;
  }, { ...emptyObserved, stepVisits: {}, supportChoices: {} });
}
export function patternSuggestion(patterns: ObservedLearningPatterns) {
  const mostVisited = Object.entries(patterns.stepVisits).sort((a, b) => b[1] - a[1])[0];
  if (mostVisited && mostVisited[1] > 1) return { kind: "step" as const, stepId: mostVisited[0], text: `You have visited “${mostVisited[0]}” a few times. Would you like to review it before you begin?` };
  const topSupport = Object.entries(patterns.supportChoices).sort((a, b) => b[1] - a[1])[0];
  if (topSupport && topSupport[1] > 1) return { kind: "support" as const, level: Number(topSupport[0]), text: `You have often chosen ${["", "full demonstrations", "visual guidance", "small hints", "an independent try"][Number(topSupport[0])]}. Would you like that ready?` };
  if (patterns.visualHintRequests >= 2) return { kind: "visual" as const, text: "Would you like visual guidance ready this time?" };
  return null;
}
