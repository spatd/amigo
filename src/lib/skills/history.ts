import type { ParentObservation, SkillHistory, SkillProgress } from "./types";

export const SKILL_HISTORY_KEY = "amigo.skill-history.v1";
export const PARENT_OBSERVATIONS_KEY = "amigo.parent-observations.v1";
const textArray = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

export function normalizeAttempt(value: unknown): SkillProgress | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (typeof item.skillId !== "string") return null;
  const supports = item.supportByStep && typeof item.supportByStep === "object" ? item.supportByStep as Record<string, unknown> : {};
  const supportByStep = Object.fromEntries(Object.entries(supports).flatMap(([key, level]) => {
    const number = Number(level);
    return Number.isFinite(number) && number >= 1 && number <= 4 ? [[key, number]] : [];
  }));
  return {
    skillId: item.skillId, outing: typeof item.outing === "string" ? item.outing : "School",
    stepsVisited: textArray(item.stepsVisited), stepsCompleted: textArray(item.stepsCompleted), stepsSkipped: textArray(item.stepsSkipped),
    stepsRevisited: textArray(item.stepsRevisited), supportByStep,
    helpRequests: Number.isFinite(Number(item.helpRequests)) ? Math.max(0, Number(item.helpRequests)) : 0,
    reflection: typeof item.reflection === "string" ? item.reflection : undefined, retry: item.retry === true,
    startedAt: typeof item.startedAt === "string" ? item.startedAt : typeof item.completedAt === "string" ? item.completedAt : new Date(0).toISOString(),
    completedAt: typeof item.completedAt === "string" ? item.completedAt : undefined,
  };
}

export function readSkillHistory(storage: Pick<Storage, "getItem" | "setItem">): SkillHistory {
  const parse = (key: string): unknown => { try { return JSON.parse(storage.getItem(key) ?? "null") as unknown; } catch { return null; } };
  const current = parse(SKILL_HISTORY_KEY);
  const legacy = parse("amigo.skill-progress.v1");
  const currentAttempts = current && typeof current === "object" && Array.isArray((current as SkillHistory).attempts) ? (current as SkillHistory).attempts : [];
  const legacyAttempts = Array.isArray(legacy) ? legacy : legacy && typeof legacy === "object" ? [legacy] : [];
  const attempts = [...currentAttempts, ...legacyAttempts].map(normalizeAttempt).filter((attempt): attempt is SkillProgress => attempt !== null);
  const unique = attempts.filter((attempt, index) => attempts.findIndex((other) => other.startedAt === attempt.startedAt && other.skillId === attempt.skillId && other.outing === attempt.outing) === index);
  const result: SkillHistory = { version: 1, attempts: unique };
  try { storage.setItem(SKILL_HISTORY_KEY, JSON.stringify(result)); } catch { /* In-memory fallback keeps the page usable when storage is disabled. */ }
  return result;
}

export function appendAttempt(storage: Pick<Storage, "getItem" | "setItem">, attempt: SkillProgress): void {
  const history = readSkillHistory(storage);
  storage.setItem(SKILL_HISTORY_KEY, JSON.stringify({ version: 1, attempts: [...history.attempts, normalizeAttempt(attempt)].filter(Boolean) }));
}

export function readParentObservations(storage: Pick<Storage, "getItem">): ParentObservation[] {
  try {
    const value = JSON.parse(storage.getItem(PARENT_OBSERVATIONS_KEY) ?? "[]") as unknown;
    if (!Array.isArray(value)) return [];
    return value.filter((item): item is ParentObservation => !!item && typeof item === "object" && typeof (item as ParentObservation).id === "string" && typeof (item as ParentObservation).skillId === "string");
  } catch { return []; }
}
