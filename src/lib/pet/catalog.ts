/**
 * Ami as a virtual pet: what Ami can eat and wear. Everything here is cheap on
 * purpose (a few Ami coins) so big rewards stay the real-world ones parents set.
 * Names live in the i18n dictionaries under pet.item.<id>.
 */

export type Need = "hunger" | "joy" | "energy" | "clean";
export const NEEDS: Need[] = ["hunger", "joy", "energy", "clean"];

export type Food = { id: string; cost: number; hunger: number; joy?: number };
export const FOODS: Food[] = [
  { id: "apple", cost: 2, hunger: 20 },
  { id: "carrot", cost: 2, hunger: 20 },
  { id: "banana", cost: 2, hunger: 22 },
  { id: "milk", cost: 2, hunger: 15, joy: 4 },
  { id: "pancakes", cost: 4, hunger: 35, joy: 6 },
  { id: "cupcake", cost: 3, hunger: 18, joy: 12 },
];

export type Slot = "head" | "face" | "neck";
export type Cosmetic = { id: string; slot: Slot; cost: number };
export const COSMETICS: Cosmetic[] = [
  { id: "party-hat", slot: "head", cost: 5 },
  { id: "bow", slot: "head", cost: 5 },
  { id: "flower", slot: "head", cost: 6 },
  { id: "beanie", slot: "head", cost: 8 },
  { id: "headphones", slot: "head", cost: 10 },
  { id: "crown", slot: "head", cost: 15 },
  { id: "glasses", slot: "face", cost: 8 },
  { id: "star-glasses", slot: "face", cost: 10 },
  { id: "bow-tie", slot: "neck", cost: 6 },
  { id: "scarf", slot: "neck", cost: 8 },
];

export const foodById = (id: string) => FOODS.find((f) => f.id === id);
export const cosmeticById = (id: string) => COSMETICS.find((c) => c.id === id);

/** Points lost per hour while awake; energy refills while Ami sleeps. */
export const DECAY: Record<Need, number> = { hunger: 5, joy: 4, energy: 3, clean: 3 };
/** Energy gained per second of sleep (fast on purpose: a nap is a short break, not a chore). */
export const SLEEP_GAIN_PER_SEC = 0.6;
