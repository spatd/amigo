"use client";

import { useEffect, useState } from "react";
import { useDemoFamily } from "@/components/demo/use-demo-family";
import { currentStats, ensurePet, newPet, type PetStats } from "@/lib/demo/family-store";
import { NEEDS, type Need } from "@/lib/pet/catalog";

/** The connected child and their Ami, with needs that tick down live. */
export function usePet() {
  const { family, ready } = useDemoFamily();
  const child = family.children.find((c) => c.id === family.activeChildId && c.connected);
  const pet = child?.pet ?? newPet();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { if (child && !child.pet) ensurePet(child.id); }, [child]);
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), pet.sleepingSince ? 1000 : 15000);
    return () => window.clearInterval(id);
  }, [pet.sleepingSince]);
  const stats: PetStats = currentStats(pet, now);
  const lowest: Need = NEEDS.reduce((a, b) => (stats[b] < stats[a] ? b : a), NEEDS[0]);
  return { family, ready, child, pet, stats, lowest, sleeping: Boolean(pet.sleepingSince) };
}
