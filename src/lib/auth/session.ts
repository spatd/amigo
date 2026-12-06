export type UserRole = "PARENT" | "SPECIALIST" | "ADMIN";

export interface SessionUser {
  id: string;
  role: UserRole;
}

/** Auth provider adapter boundary. Replace with verified Auth.js session lookup before exposing private routes. */
export async function getSessionUser(): Promise<SessionUser | null> {
  return null;
}
