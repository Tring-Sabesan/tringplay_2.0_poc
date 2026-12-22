"use client";

import { useSettingsStore } from "@tringplay/hooks";
import { useEffect } from "react";

/** Loads the saved viewer settings after mount. Render once, in the root layout. */
export function SettingsHydrator() {
  useEffect(() => {
    void useSettingsStore.persist.rehydrate();
  }, []);
  return null;
}
