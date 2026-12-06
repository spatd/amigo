"use client";

import { useCallback, useEffect, useState } from "react";
import { emptyDemoFamily, readDemoFamily, type DemoFamily } from "@/lib/demo/family-store";

export function useDemoFamily() {
  const [family, setFamily] = useState<DemoFamily>(emptyDemoFamily);
  const [ready, setReady] = useState(false);
  const refresh = useCallback(() => { setFamily(readDemoFamily()); setReady(true); }, []);
  useEffect(() => {
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener("amigo-demo-family-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("amigo-demo-family-change", refresh);
    };
  }, [refresh]);
  return { family, ready, refresh };
}
