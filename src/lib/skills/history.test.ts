import { describe, expect, it } from "vitest";
import { appendAttempt, readSkillHistory, SKILL_HISTORY_KEY } from "./history";
import type { SkillProgress } from "./types";

function attempt(outing: string, startedAt: string): SkillProgress {
  return { skillId: "pack-backpack", outing, stepsVisited: ["ready"], stepsCompleted: [], stepsSkipped: [], stepsRevisited: [], supportByStep: { ready: 2 }, helpRequests: 1, retry: false, startedAt };
}

describe("skill history", () => {
  it("preserves separate attempts and their contexts and support history", () => {
    const storage = new Map<string, string>();
    const adapter = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => { storage.set(key, value); } };
    appendAttempt(adapter, attempt("School", "2026-01-01T00:00:00Z"));
    appendAttempt(adapter, attempt("Walk", "2026-01-02T00:00:00Z"));
    const history = readSkillHistory(adapter);
    expect(history.attempts).toHaveLength(2);
    expect(history.attempts.map((item) => item.outing)).toEqual(["School", "Walk"]);
    expect(history.attempts[1].supportByStep.ready).toBe(2);
  });

  it("migrates old array and tolerates incomplete or malformed records", () => {
    const storage = new Map<string, string>([["amigo.skill-progress.v1", JSON.stringify([attempt("School", "2026-01-01T00:00:00Z"), { skillId: "pack-backpack" }, null, { bad: true }])], [SKILL_HISTORY_KEY, "broken json"]]);
    const adapter = { getItem: (key: string) => storage.get(key) ?? null, setItem: (key: string, value: string) => { storage.set(key, value); } };
    const history = readSkillHistory(adapter);
    expect(history.version).toBe(1);
    expect(history.attempts).toHaveLength(2);
    expect(history.attempts[1].supportByStep).toEqual({});
  });
});
