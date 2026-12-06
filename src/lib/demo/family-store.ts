export const FAMILY_STORAGE_KEY = "amigo.demo.family.v1";

export type DemoChild = {
  id: string;
  name: string;
  connectionCode: string;
  connected: boolean;
  createdAt: string;
  completedAdventureIds: string[];
  coins: number;
  redeemedRewardIds: string[];
};

export type DemoFamily = { children: DemoChild[]; activeChildId: string | null };

export function emptyDemoFamily(): DemoFamily { return { children: [], activeChildId: null }; }

export function readDemoFamily(): DemoFamily {
  if (typeof window === "undefined") return emptyDemoFamily();
  try {
    const raw = window.localStorage.getItem(FAMILY_STORAGE_KEY);
    if (!raw) return emptyDemoFamily();
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !Array.isArray((value as DemoFamily).children)) return emptyDemoFamily();
    return value as DemoFamily;
  } catch { return emptyDemoFamily(); }
}

export function writeDemoFamily(family: DemoFamily) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(FAMILY_STORAGE_KEY, JSON.stringify(family));
  window.dispatchEvent(new Event("amigo-demo-family-change"));
}

export function updateDemoFamily(update: (family: DemoFamily) => DemoFamily) {
  const next = update(readDemoFamily());
  writeDemoFamily(next);
  return next;
}

export function makeConnectionCode(children: DemoChild[]) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  do {
    const bytes = new Uint8Array(6);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(bytes);
    else for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    code = Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join("");
  } while (children.some((child) => child.connectionCode === code));
  return code;
}
