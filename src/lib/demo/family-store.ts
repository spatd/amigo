import { stickerFor } from "@/lib/stickers/emoji";
import { COSMETICS, DECAY, FOODS, NEEDS, SLEEP_GAIN_PER_SEC, type Need, type Slot } from "@/lib/pet/catalog";

export const FAMILY_STORAGE_KEY = "amigo.demo.family.v1";

export type PetStats = Record<Need, number>;
/** Ami as the child's pet: needs, pantry, wardrobe. Stats decay with real time (see currentStats). */
export type PetState = {
  stats: PetStats;
  /** When `stats` were last written. */
  at: string;
  sleepingSince?: string | null;
  inventory: Record<string, number>;
  owned: string[];
  equipped: Partial<Record<Slot, string>>;
};

export type DemoChild = {
  id: string;
  name: string;
  connectionCode: string;
  connected: boolean;
  createdAt: string;
  /** Every task the child has ever finished (used for path progress). */
  completedAdventureIds: string[];
  /** Ami coins balance. */
  coins: number;
  redeemedRewardIds: string[];
  /** taskId -> days (YYYY-MM-DD) it was done; a task pays coins once per day. */
  taskDays?: Record<string, string[]>;
  pet?: PetState;
};

export type ParentProfile = { id: string; name: string; email: string };

export type ActivityKind = "task" | "reward-request" | "reward-given" | "reward-declined" | "connected" | "claim" | "claim-approved" | "claim-rejected" | "pet-buy";
export type ActivityEvent = { id: string; childId: string; kind: ActivityKind; taskId?: string; title?: string; sticker?: string; rewardTitle?: string; rewardEmoji?: string; coins: number; at: string };

/** A real-world reward the parent sets up (toy, park, cinema...); children spend Ami coins on it. */
export type FamilyReward = { id: string; title: string; emoji: string; sticker?: string; cost: number; createdAt: string };
export type RewardRequest = { id: string; childId: string; rewardId: string; title: string; emoji: string; sticker?: string; cost: number; status: "waiting" | "given" | "declined"; at: string; resolvedAt?: string };

/** A task the parent invents ("feed the cat"), with the coins it pays. */
export type CustomTask = { id: string; title: string; sticker: string; coins: number; createdAt: string };
/** Child says a parent task is done; the parent confirms before coins are paid. */
export type TaskClaim = { id: string; childId: string; taskId: string; title: string; sticker: string; coins: number; status: "waiting" | "approved" | "rejected"; at: string; resolvedAt?: string };

export type DemoFamily = {
  children: DemoChild[];
  activeChildId: string | null;
  parent?: ParentProfile | null;
  activity?: ActivityEvent[];
  rewards?: FamilyReward[];
  requests?: RewardRequest[];
  /** Parent's coin price for built-in lessons (taskId -> coins). */
  taskCoins?: Record<string, number>;
  customTasks?: CustomTask[];
  claims?: TaskClaim[];
};

export function emptyDemoFamily(): DemoFamily { return { children: [], activeChildId: null, parent: null, activity: [], rewards: [], requests: [], taskCoins: {}, customTasks: [], claims: [] }; }

export function readDemoFamily(): DemoFamily {
  if (typeof window === "undefined") return emptyDemoFamily();
  try {
    const raw = window.localStorage.getItem(FAMILY_STORAGE_KEY);
    if (!raw) return emptyDemoFamily();
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !Array.isArray((value as DemoFamily).children)) return emptyDemoFamily();
    const f = value as DemoFamily;
    // older rewards only had an emoji: give each one the matching illustrated sticker
    const rewards = (f.rewards ?? []).map((r) => (r.sticker ? r : { ...r, sticker: stickerFor(r.emoji) }));
    const requests = (f.requests ?? []).map((r) => (r.sticker ? r : { ...r, sticker: stickerFor(r.emoji) }));
    return { ...f, rewards, requests, activity: f.activity ?? [], parent: f.parent ?? null, taskCoins: f.taskCoins ?? {}, customTasks: f.customTasks ?? [], claims: f.claims ?? [] };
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

export const newId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2)}`);
export const todayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const log = (f: DemoFamily, e: Omit<ActivityEvent, "id" | "at">) => [{ ...e, id: newId(), at: new Date().toISOString() }, ...(f.activity ?? [])].slice(0, 300);
const mapChild = (f: DemoFamily, id: string, fn: (c: DemoChild) => DemoChild) => f.children.map((c) => (c.id === id ? fn(c) : c));

export function doneToday(child: DemoChild | undefined, taskId: string) {
  return Boolean(child?.taskDays?.[taskId]?.includes(todayKey()));
}

/** Coins a built-in lesson pays in this family (the parent can change the default). */
export function lessonCoins(family: DemoFamily, taskId: string, fallback: number) {
  return family.taskCoins?.[taskId] ?? fallback;
}

/** Mark a task done. Pays `coins` once per day per task; returns what was earned (0 if already done today). */
export function completeTask(childId: string, taskId: string, coins: number) {
  let earned = 0;
  updateDemoFamily((f) => {
    const child = f.children.find((c) => c.id === childId);
    if (!child) return f;
    const today = todayKey();
    const days = child.taskDays?.[taskId] ?? [];
    earned = days.includes(today) ? 0 : coins;
    const children = mapChild(f, childId, (c) => ({
      ...c,
      coins: c.coins + earned,
      completedAdventureIds: c.completedAdventureIds.includes(taskId) ? c.completedAdventureIds : [...c.completedAdventureIds, taskId],
      taskDays: { ...(c.taskDays ?? {}), [taskId]: earned ? [...days, today].slice(-60) : days },
    }));
    return { ...f, children, activity: log(f, { childId, kind: "task", taskId, coins: earned }) };
  });
  return earned;
}

/* ------------------------------------------------------------ parent tasks */

/** Child says "I did it" on a parent task. One claim per task per day. */
export function claimCustomTask(childId: string, task: CustomTask) {
  let ok = false;
  updateDemoFamily((f) => {
    if (claimToday(f, childId, task.id)) return f;
    ok = true;
    const claim: TaskClaim = { id: newId(), childId, taskId: task.id, title: task.title, sticker: task.sticker, coins: task.coins, status: "waiting", at: new Date().toISOString() };
    return { ...f, claims: [claim, ...(f.claims ?? [])].slice(0, 200), activity: log(f, { childId, kind: "claim", taskId: task.id, title: task.title, sticker: task.sticker, coins: 0 }) };
  });
  return ok;
}

export function claimToday(family: DemoFamily, childId: string, taskId: string) {
  const today = todayKey();
  return (family.claims ?? []).find((c) => c.childId === childId && c.taskId === taskId && c.status !== "rejected" && todayKey(new Date(c.at)) === today);
}

export function resolveClaim(claimId: string, status: "approved" | "rejected") {
  updateDemoFamily((f) => {
    const claim = (f.claims ?? []).find((c) => c.id === claimId);
    if (!claim || claim.status !== "waiting") return f;
    const pay = status === "approved" ? claim.coins : 0;
    return {
      ...f,
      children: mapChild(f, claim.childId, (c) => ({ ...c, coins: c.coins + pay })),
      claims: (f.claims ?? []).map((c) => (c.id === claimId ? { ...c, status, resolvedAt: new Date().toISOString() } : c)),
      activity: log(f, { childId: claim.childId, kind: status === "approved" ? "claim-approved" : "claim-rejected", taskId: claim.taskId, title: claim.title, sticker: claim.sticker, coins: pay }),
    };
  });
}

/* ------------------------------------------------------------ real rewards */

/** Child asks for a reward: coins are set aside now and returned if the parent declines. */
export function requestReward(childId: string, reward: FamilyReward) {
  let ok = false;
  updateDemoFamily((f) => {
    const child = f.children.find((c) => c.id === childId);
    if (!child || child.coins < reward.cost) return f;
    ok = true;
    const req: RewardRequest = { id: newId(), childId, rewardId: reward.id, title: reward.title, emoji: reward.emoji, sticker: reward.sticker, cost: reward.cost, status: "waiting", at: new Date().toISOString() };
    return {
      ...f,
      children: mapChild(f, childId, (c) => ({ ...c, coins: c.coins - reward.cost })),
      requests: [req, ...(f.requests ?? [])],
      activity: log(f, { childId, kind: "reward-request", rewardTitle: reward.title, rewardEmoji: reward.emoji, sticker: reward.sticker, coins: -reward.cost }),
    };
  });
  return ok;
}

export function resolveRequest(requestId: string, status: "given" | "declined") {
  updateDemoFamily((f) => {
    const req = (f.requests ?? []).find((r) => r.id === requestId);
    if (!req || req.status !== "waiting") return f;
    const refund = status === "declined" ? req.cost : 0;
    return {
      ...f,
      children: mapChild(f, req.childId, (c) => ({ ...c, coins: c.coins + refund })),
      requests: (f.requests ?? []).map((r) => (r.id === requestId ? { ...r, status, resolvedAt: new Date().toISOString() } : r)),
      activity: log(f, { childId: req.childId, kind: status === "given" ? "reward-given" : "reward-declined", rewardTitle: req.title, rewardEmoji: req.emoji, sticker: req.sticker, coins: refund }),
    };
  });
}

/* ------------------------------------------------------------ Ami the pet */

const clamp = (n: number) => Math.max(0, Math.min(100, n));

export function newPet(): PetState {
  return { stats: { hunger: 70, joy: 80, energy: 85, clean: 75 }, at: new Date().toISOString(), sleepingSince: null, inventory: { apple: 2, milk: 1 }, owned: [], equipped: {} };
}

/** Needs right now: stored values minus decay since `at`, plus energy from an ongoing nap. */
export function currentStats(pet: PetState, now = Date.now()): PetStats {
  const hours = Math.max(0, (now - new Date(pet.at).getTime()) / 3_600_000);
  const out = {} as PetStats;
  for (const n of NEEDS) out[n] = clamp(pet.stats[n] - DECAY[n] * hours * (n === "energy" && pet.sleepingSince ? 0 : 1));
  if (pet.sleepingSince) out.energy = clamp(out.energy + ((now - new Date(pet.sleepingSince).getTime()) / 1000) * SLEEP_GAIN_PER_SEC);
  return out;
}

function updatePet(childId: string, fn: (pet: PetState, child: DemoChild) => { pet: PetState; coins?: number } | null) {
  let ok = false;
  updateDemoFamily((f) => {
    const child = f.children.find((c) => c.id === childId);
    if (!child) return f;
    const pet = child.pet ?? newPet();
    const res = fn(pet, child);
    if (!res) return f;
    ok = true;
    return { ...f, children: mapChild(f, childId, (c) => ({ ...c, pet: res.pet, coins: c.coins - (res.coins ?? 0) })) };
  });
  return ok;
}

/** Snapshot current stats into the store with a change applied. */
const touch = (pet: PetState, delta: Partial<PetStats> = {}, extra: Partial<PetState> = {}): PetState => {
  const s = currentStats(pet);
  for (const n of NEEDS) s[n] = clamp(s[n] + (delta[n] ?? 0));
  return { ...pet, ...extra, stats: s, at: new Date().toISOString(), sleepingSince: extra.sleepingSince !== undefined ? extra.sleepingSince : pet.sleepingSince };
};

export function ensurePet(childId: string) { return updatePet(childId, (pet, child) => (child.pet ? null : { pet })); }

export function buyFood(childId: string, foodId: string) {
  const food = FOODS.find((x) => x.id === foodId);
  return updatePet(childId, (pet, child) => {
    if (!food || child.coins < food.cost) return null;
    return { pet: { ...pet, inventory: { ...pet.inventory, [foodId]: (pet.inventory[foodId] ?? 0) + 1 } }, coins: food.cost };
  });
}

export function buyCosmetic(childId: string, itemId: string) {
  const item = COSMETICS.find((x) => x.id === itemId);
  return updatePet(childId, (pet, child) => {
    if (!item || pet.owned.includes(itemId) || child.coins < item.cost) return null;
    return { pet: { ...pet, owned: [...pet.owned, itemId], equipped: { ...pet.equipped, [item.slot]: itemId } }, coins: item.cost };
  });
}

export function equipCosmetic(childId: string, slot: Slot, itemId: string | null) {
  return updatePet(childId, (pet) => {
    if (itemId && !pet.owned.includes(itemId)) return null;
    const equipped = { ...pet.equipped };
    if (itemId) equipped[slot] = itemId; else delete equipped[slot];
    return { pet: { ...pet, equipped } };
  });
}

export function feedPet(childId: string, foodId: string) {
  const food = FOODS.find((x) => x.id === foodId);
  return updatePet(childId, (pet) => {
    if (!food || !(pet.inventory[foodId] > 0) || pet.sleepingSince) return null;
    const inventory = { ...pet.inventory, [foodId]: pet.inventory[foodId] - 1 };
    if (!inventory[foodId]) delete inventory[foodId];
    return { pet: touch({ ...pet, inventory }, { hunger: food.hunger, joy: food.joy ?? 0 }) };
  });
}

export function carePet(childId: string, kind: "wash" | "play" | "pet" | "sleep" | "wake") {
  return updatePet(childId, (pet) => {
    if (kind === "sleep") return pet.sleepingSince ? null : { pet: touch(pet, {}, { sleepingSince: new Date().toISOString() }) };
    if (kind === "wake") return pet.sleepingSince ? { pet: touch(pet, {}, { sleepingSince: null }) } : null;
    if (pet.sleepingSince) return null;
    const delta: Partial<PetStats> = kind === "wash" ? { clean: 45, joy: 4 } : kind === "play" ? { joy: 30, energy: -10, clean: -8, hunger: -5 } : { joy: 6 };
    return { pet: touch(pet, delta) };
  });
}

export function logActivity(event: Omit<ActivityEvent, "id" | "at">) {
  updateDemoFamily((f) => ({ ...f, activity: log(f, event) }));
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
