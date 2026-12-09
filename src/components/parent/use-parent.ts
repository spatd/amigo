"use client";

import { useEffect, useState } from "react";
import { AUTH_EVENT, currentParent } from "@/lib/demo/parent-auth";
import type { ParentProfile } from "@/lib/demo/family-store";

/** The signed-in demo parent, kept in sync across tabs. `ready` is false until the browser has been checked. */
export function useParent() {
  const [parent, setParent] = useState<ParentProfile | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const read = () => { setParent(currentParent()); setReady(true); };
    read();
    window.addEventListener(AUTH_EVENT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(AUTH_EVENT, read); window.removeEventListener("storage", read); };
  }, []);
  return { parent, ready };
}
