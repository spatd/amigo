import { describe, expect, it } from "vitest";
import { recommendPractice } from "@/lib/skills/recommend-practice";
import type { SkillProgress } from "@/lib/skills/types";

const sample = (outing: string, startedAt: string): SkillProgress => ({ skillId: "pack-backpack", outing, stepsVisited: [], stepsCompleted: [], stepsSkipped: [], stepsRevisited: [], supportByStep: { ready: 3 }, helpRequests: 0, retry: false, startedAt });

describe("practice recommendations", () => {
  it("shows no suggestion with no real history", () => expect(recommendPractice([])).toBeNull());
  it("offers a new situation based on missing context in actual attempts", () => expect(recommendPractice([sample("School", "2026-01-01")])?.outing).toBe("Walk"));
  it("uses support preference from the latest attempt when contexts are represented", () => {
    const recommendation = recommendPractice([sample("School", "2026-01-01"), sample("Walk", "2026-01-02"), sample("Short trip", "2026-01-03")]);
    expect(recommendation?.support).toBe(3);
    expect(recommendation?.outing).toBe("Short trip");
  });
});
