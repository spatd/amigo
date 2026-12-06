import { describe, expect, it } from "vitest";
import { defaultAccessibilityPreferences, defaultLearningPreferences, inferLearningPatterns, LEARNING_PROFILE_KEY, normalizeProfile, readLearningProfile, saveExplicitPreferences } from "./profile";
import type { SkillProgress } from "./types";

function memory(initial: Record<string, string> = {}) {
  const values = new Map(Object.entries(initial));
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => { values.set(key, value); }, values };
}
const attempt: SkillProgress = { skillId: "pack-backpack", outing: "Walk", stepsVisited: ["ready"], stepsCompleted: [], stepsSkipped: [], stepsRevisited: [], supportByStep: { ready: 2 }, helpRequests: 2, retry: false, startedAt: "2026-01-01T00:00:00Z" };

describe("adaptive learning profile", () => {
  it("persists child preferences and uses defaults for absent or invalid values", () => {
    const storage = memory();
    const saved = saveExplicitPreferences(storage, { ...defaultLearningPreferences, shortInstructions: true }, { ...defaultAccessibilityPreferences, textSize: "large" });
    expect(readLearningProfile(storage).explicit.shortInstructions).toBe(true);
    expect(readLearningProfile(storage).accessibility.textSize).toBe("large");
    expect(saved.updatedAt).not.toBe(new Date(0).toISOString());
    expect(normalizeProfile({ explicit: { pictures: "yes" }, accessibility: { textSize: "huge" } }).explicit.pictures).toBe(defaultLearningPreferences.pictures);
    expect(readLearningProfile(memory()).explicit).toEqual(defaultLearningPreferences);
  });

  it("keeps inferred patterns separate from saved explicit preferences", () => {
    const storage = memory({ [LEARNING_PROFILE_KEY]: JSON.stringify({ version: 1, explicit: { ...defaultLearningPreferences, pictures: false }, accessibility: defaultAccessibilityPreferences, observed: {}, updatedAt: "2026-01-01" }) });
    const before = readLearningProfile(storage);
    const patterns = inferLearningPatterns([attempt, { ...attempt, startedAt: "2026-01-02T00:00:00Z" }]);
    const after = readLearningProfile(storage);
    expect(patterns.visualHintRequests).toBe(4);
    expect(patterns.stepVisits.ready).toBe(2);
    expect(after.explicit.pictures).toBe(false);
    expect(after.explicit).toEqual(before.explicit);
  });

  it("fills in fields from older profile records without crashing", () => {
    const result = normalizeProfile({ explicit: { oneStepAtATime: false }, observed: "old" });
    expect(result.version).toBe(1);
    expect(result.explicit.oneStepAtATime).toBe(false);
    expect(result.explicit.pictures).toBe(defaultLearningPreferences.pictures);
    expect(result.observed.visualHintRequests).toBe(0);
  });
});
