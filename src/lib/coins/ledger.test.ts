import { describe, expect, it } from "vitest";
import { recordCoinAward } from "@/lib/coins/ledger";

describe("coin ledger input invariants", () => {
  it("rejects non-positive coin amounts before database access", async () => {
    await expect(recordCoinAward({ childId: "child-1", completionId: "completion-1", amount: 0, reason: "approved task" }))
      .rejects.toThrow("positive integers");
  });

  it("rejects fractional coin amounts before database access", async () => {
    await expect(recordCoinAward({ childId: "child-1", completionId: "completion-1", amount: 1.5, reason: "approved task" }))
      .rejects.toThrow("positive integers");
  });
});
