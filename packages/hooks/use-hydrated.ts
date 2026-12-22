"use client";

import { useEffect, useSyncExternalStore } from "react";

type PersistedStore = {
  persist: {
    rehydrate(): Promise<void> | void;
    hasHydrated(): boolean;
    onFinishHydration(listener: () => void): () => void;
  };
};

/**
 * Persisted stores use `skipHydration` so server and first client render match. Call this in a
 * component that reads one: it loads the saved values after mount and returns `true` once they are
 * in. Render the empty state until then.
 */
export function useHydrated(store: PersistedStore): boolean {
  useEffect(() => {
    if (!store.persist.hasHydrated()) void store.persist.rehydrate();
  }, [store]);
  return useSyncExternalStore(
    (onChange) => store.persist.onFinishHydration(onChange),
    () => store.persist.hasHydrated(),
    () => false,
  );
}
