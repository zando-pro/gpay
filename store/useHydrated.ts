"use client";

import { useEffect, useState } from "react";
import { useAppStore } from "./useAppStore";

/** True once the persisted store has been rehydrated from localStorage (client only). */
export function useHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    setHydrated(useAppStore.persist.hasHydrated());
    return unsub;
  }, []);
  return hydrated;
}
