/**
 * Demo parent accounts, kept in this browser only.
 * Passwords are salted and hashed with SHA-256 before they are stored, but this is
 * still a local demo: it is not a substitute for a real server-side sign-in.
 */
import { newId, readDemoFamily, updateDemoFamily, type FamilyReward, type ParentProfile } from "@/lib/demo/family-store";

const ACCOUNTS_KEY = "amigo.demo.accounts.v1";
const SESSION_KEY = "amigo.demo.session.v1";
export const AUTH_EVENT = "amigo-auth-change";

type StoredAccount = ParentProfile & { salt: string; hash: string; createdAt: string };
export type AuthError = "email-taken" | "bad-login" | "weak-password" | "bad-email" | "no-name";

function readAccounts(): StoredAccount[] {
  try { const raw = localStorage.getItem(ACCOUNTS_KEY); return raw ? (JSON.parse(raw) as StoredAccount[]) : []; } catch { return []; }
}
function writeAccounts(list: StoredAccount[]) { localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(list)); }

async function hash(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function currentParent(): ParentProfile | null {
  try {
    const id = localStorage.getItem(SESSION_KEY);
    if (!id) return null;
    const acc = readAccounts().find((a) => a.id === id);
    return acc ? { id: acc.id, name: acc.name, email: acc.email } : null;
  } catch { return null; }
}

function startSession(p: ParentProfile, starter?: string[]) {
  localStorage.setItem(SESSION_KEY, p.id);
  // The family in this browser now belongs to this parent.
  const profile: ParentProfile = { id: p.id, name: p.name, email: p.email }; // never copy the hash into the family record
  updateDemoFamily((f) => ({ ...f, parent: profile, rewards: f.rewards?.length ? f.rewards : starterRewards(starter) }));
  window.dispatchEvent(new Event(AUTH_EVENT));
}

export async function signUp(name: string, email: string, password: string, starter?: string[]): Promise<AuthError | null> {
  if (!name.trim()) return "no-name";
  if (!isEmail(email)) return "bad-email";
  if (password.length < 8) return "weak-password";
  const list = readAccounts();
  const normalized = email.trim().toLowerCase();
  if (list.some((a) => a.email === normalized)) return "email-taken";
  const salt = newId();
  const account: StoredAccount = { id: newId(), name: name.trim(), email: normalized, salt, hash: await hash(password, salt), createdAt: new Date().toISOString() };
  writeAccounts([...list, account]);
  startSession(account, starter);
  return null;
}

export async function signIn(email: string, password: string): Promise<AuthError | null> {
  const acc = readAccounts().find((a) => a.email === email.trim().toLowerCase());
  if (!acc || (await hash(password, acc.salt)) !== acc.hash) return "bad-login";
  startSession(acc);
  return null;
}

export function signOut() {
  localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/** A few rewards to start with; parents edit, delete or add their own. */
function starterRewards(titles = ["Extra bedtime story", "Ice cream together", "Trip to the park", "A small toy"]): FamilyReward[] {
  const at = new Date().toISOString();
  const base = [["📚", "book", 150], ["🍦", "ice-cream", 250], ["🛝", "park", 400], ["🧸", "teddy", 600]] as const;
  return base.map(([emoji, sticker, cost], i) => ({ id: newId(), title: titles[i] ?? "", emoji, sticker, cost, createdAt: at }));
}

export function familyHasParent() { return Boolean(readDemoFamily().parent); }
