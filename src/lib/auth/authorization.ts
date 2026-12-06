import { getPrisma } from "@/lib/db/prisma";
import type { SessionUser } from "@/lib/auth/session";

export class AuthorizationError extends Error {
  constructor(message = "You are not allowed to access this resource.") {
    super(message);
    this.name = "AuthorizationError";
  }
}

export async function requireRole(user: SessionUser | null, roles: readonly SessionUser["role"][]) {
  if (!user || !roles.includes(user.role)) throw new AuthorizationError();
  return user;
}

export async function requireParentChildAccess(user: SessionUser | null, childId: string) {
  const parent = await requireRole(user, ["PARENT", "ADMIN"]);
  if (parent.role === "ADMIN") return parent;
  const prisma = await getPrisma();
  const relationship = await prisma.parentChildRelationship.findFirst({
    where: { parentId: parent.id, childId, status: "ACTIVE" },
    select: { id: true },
  });
  if (!relationship) throw new AuthorizationError();
  return parent;
}

export async function requireSpecialistProgressAccess(user: SessionUser | null, childId: string) {
  const specialist = await requireRole(user, ["SPECIALIST"]);
  const prisma = await getPrisma();
  const profile = await prisma.specialistProfile.findUnique({
    where: { userId: specialist.id },
    select: { id: true },
  });
  if (!profile) throw new AuthorizationError();
  const access = await prisma.specialistChildAccess.findFirst({
    where: {
      specialistId: profile.id,
      childId,
      status: "ACTIVE",
      canViewProgress: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
    select: { id: true },
  });
  if (!access) throw new AuthorizationError();
  return specialist;
}
