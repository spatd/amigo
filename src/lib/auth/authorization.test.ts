import { describe, expect, it, vi } from "vitest";
import { AuthorizationError, requireParentChildAccess, requireRole, requireSpecialistProgressAccess } from "@/lib/auth/authorization";

vi.mock("@/lib/db/prisma", () => ({
  getPrisma: async () => ({
    parentChildRelationship: { findFirst: vi.fn().mockResolvedValue(null) },
    specialistProfile: { findUnique: vi.fn().mockResolvedValue(null) },
    specialistChildAccess: { findFirst: vi.fn().mockResolvedValue(null) },
  }),
}));

describe("server-side authorization", () => {
  it("denies missing sessions", async () => {
    await expect(requireRole(null, ["PARENT"])).rejects.toBeInstanceOf(AuthorizationError);
  });

  it("denies a parent without an active child relationship", async () => {
    await expect(requireParentChildAccess({ id: "parent-1", role: "PARENT" }, "child-1"))
      .rejects.toThrow(AuthorizationError);
  });

  it("denies a specialist without an active scoped grant", async () => {
    await expect(requireSpecialistProgressAccess({ id: "specialist-1", role: "SPECIALIST" }, "child-1"))
      .rejects.toThrow(AuthorizationError);
  });
});
