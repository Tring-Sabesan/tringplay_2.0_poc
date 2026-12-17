"use client";

import { VIDEO_QUALITIES, type VideoQuality } from "@tringplay/constants";
import { resolveClientId } from "@tringplay/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type SettingsState = {
  autoplayNext: boolean;
  captions: boolean;
  quality: VideoQuality;
  autoplayHero: boolean;
};

export type SettingsActions = {
  setSetting: <K extends keyof SettingsState>(key: K, value: SettingsState[K]) => void;
  reset: () => void;
};

export const DEFAULT_SETTINGS: SettingsState = {
  autoplayNext: true,
  captions: false,
  quality: "auto",
  autoplayHero: true,
};

/**
 * Viewer preferences, saved in this browser only (no backend, no account sync).
 * `skipHydration` keeps server and first client render identical; <SettingsHydrator /> loads the
 * saved values right after mount.
 */
export const useSettingsStore = create<SettingsState & SettingsActions>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      setSetting: (key, value) => set({ [key]: value }),
      reset: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: `tringplay:settings:${resolveClientId()}`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): SettingsState => ({
        autoplayNext: s.autoplayNext,
        captions: s.captions,
        quality: s.quality,
        autoplayHero: s.autoplayHero,
      }),
      // Stored JSON is untrusted: keep only values of the right type, fall back to defaults.
      merge: (stored, current) => {
        const v = (stored ?? {}) as Partial<Record<keyof SettingsState, unknown>>;
        return {
          ...current,
          autoplayNext: typeof v.autoplayNext === "boolean" ? v.autoplayNext : current.autoplayNext,
          captions: typeof v.captions === "boolean" ? v.captions : current.captions,
          autoplayHero: typeof v.autoplayHero === "boolean" ? v.autoplayHero : current.autoplayHero,
          quality: VIDEO_QUALITIES.find((q) => q === v.quality) ?? current.quality,
        };
      },
    },
  ),
);
