/**
 * Ami as a virtual pet: what Ami can eat and wear. Everything here is cheap on
 * purpose (a few Ami coins) so big rewards stay the real-world ones parents set.
 * Names live in the i18n dictionaries under pet.item.<id>.
 */

export type Need = "hunger" | "joy" | "energy" | "clean";
export const NEEDS: Need[] = ["hunger", "joy", "energy", "clean"];

export type Food = { id: string; cost: number; hunger: number; joy?: number };
export const FOODS: Food[] = [
  { id: "apple", cost: 10, hunger: 20 },
  { id: "carrot", cost: 10, hunger: 20 },
  { id: "banana", cost: 10, hunger: 22 },
  { id: "milk", cost: 10, hunger: 15, joy: 4 },
  { id: "pancakes", cost: 20, hunger: 35, joy: 6 },
  { id: "cupcake", cost: 15, hunger: 18, joy: 12 },
];

export type Slot = "head" | "face" | "neck";
export type Cosmetic = { id: string; slot: Slot; cost: number };
export const COSMETICS: Cosmetic[] = [
  { id: "party-hat", slot: "head", cost: 25 },
  { id: "bow", slot: "head", cost: 25 },
  { id: "flower", slot: "head", cost: 30 },
  { id: "beanie", slot: "head", cost: 40 },
  { id: "headphones", slot: "head", cost: 50 },
  { id: "crown", slot: "head", cost: 75 },
  { id: "glasses", slot: "face", cost: 40 },
  { id: "star-glasses", slot: "face", cost: 50 },
  { id: "bow-tie", slot: "neck", cost: 30 },
  { id: "scarf", slot: "neck", cost: 40 },
];

export const foodById = (id: string) => FOODS.find((f) => f.id === id);
export const cosmeticById = (id: string) => COSMETICS.find((c) => c.id === id);

/** Points lost per hour while awake; energy refills while Ami sleeps. */
export const DECAY: Record<Need, number> = { hunger: 5, joy: 4, energy: 3, clean: 3 };
/** Energy gained per second of sleep (fast on purpose: a nap is a short break, not a chore). */
export const SLEEP_GAIN_PER_SEC = 0.6;
