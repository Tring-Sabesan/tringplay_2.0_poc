"use client";

import { resolveClientId } from "@tringplay/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type FavouritesState = {
  /** `kind/slug` of the titles the viewer marked as favourite. */
  favourites: string[];
};

export type FavouritesActions = {
  toggleFavourite: (key: string) => void;
};

/** The viewer's favourite titles, saved in this browser only (not synced to an account). */
export const useFavouritesStore = create<FavouritesState & FavouritesActions>()(
  persist(
    (set) => ({
      favourites: [],
      toggleFavourite: (key) =>
        set((s) => ({
          favourites: s.favourites.includes(key)
            ? s.favourites.filter((k) => k !== key)
            : [...s.favourites, key],
        })),
    }),
    {
      name: `tringplay:favourites:${resolveClientId()}`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): FavouritesState => ({ favourites: s.favourites }),
      merge: (stored, current) => {
        const v = (stored ?? {}) as { favourites?: unknown };
        const favourites = Array.isArray(v.favourites)
          ? v.favourites.filter((i): i is string => typeof i === "string")
          : [];
        return { ...current, favourites };
      },
    },
  ),
);
