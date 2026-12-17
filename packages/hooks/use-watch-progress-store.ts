"use client";

import { CONTENT_KINDS, type ContentKind } from "@tringplay/constants";
import { resolveClientId } from "@tringplay/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type WatchEntry = {
  profileId: string;
  kind: ContentKind;
  slug: string;
  /** Seconds. */
  position: number;
  /** Seconds. */
  duration: number;
  updatedAt: number;
};

export type WatchProgressState = { entries: Record<string, WatchEntry> };

export type WatchProgressActions = {
  record: (entry: Omit<WatchEntry, "updatedAt">) => void;
  remove: (key: string) => void;
};

/** Single-viewer app: every entry belongs to this id (kept so entries saved earlier still match). */
export const DEFAULT_PROFILE_ID = "default";

export const watchKey = (profileId: string, kind: ContentKind, slug: string) =>
  `${profileId}:${kind}/${slug}`;

/** Below this many seconds, or within the last stretch, a title does not count as "in progress". */
export const MIN_RESUME_SECONDS = 10;
export const COMPLETE_RATIO = 0.95;
const MAX_ENTRIES = 100;

export const isInProgress = (e: WatchEntry) =>
  e.duration > 0 && e.position >= MIN_RESUME_SECONDS && e.position / e.duration < COMPLETE_RATIO;

/** Where each viewer stopped, saved in this browser only (no account sync). */
export const useWatchProgressStore = create<WatchProgressState & WatchProgressActions>()(
  persist(
    (set) => ({
      entries: {},
      record: (entry) =>
        set((s) => {
          const entries = {
            ...s.entries,
            [watchKey(entry.profileId, entry.kind, entry.slug)]: {
              ...entry,
              updatedAt: Date.now(),
            },
          };
          // Keep the newest entries only, so storage stays small.
          const keys = Object.keys(entries);
          if (keys.length <= MAX_ENTRIES) return { entries };
          const newest = keys
            .sort((a, b) => entries[b]!.updatedAt - entries[a]!.updatedAt)
            .slice(0, MAX_ENTRIES);
          return { entries: Object.fromEntries(newest.map((k) => [k, entries[k]!])) };
        }),
      remove: (key) =>
        set((s) => ({
          entries: Object.fromEntries(Object.entries(s.entries).filter(([k]) => k !== key)),
        })),
    }),
    {
      name: `tringplay:watch-progress:${resolveClientId()}`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): WatchProgressState => ({ entries: s.entries }),
      merge: (stored, current) => {
        const raw = (stored as { entries?: unknown } | undefined)?.entries;
        const entries: Record<string, WatchEntry> = {};
        if (typeof raw === "object" && raw !== null) {
          for (const [key, value] of Object.entries(raw)) {
            const e = value as Partial<WatchEntry>;
            const kind = CONTENT_KINDS.find((k) => k === e.kind);
            if (
              kind &&
              typeof e.slug === "string" &&
              typeof e.position === "number" &&
              typeof e.duration === "number" &&
              typeof e.updatedAt === "number"
            ) {
              entries[key] = {
                profileId: typeof e.profileId === "string" ? e.profileId : DEFAULT_PROFILE_ID,
                kind,
                slug: e.slug,
                position: e.position,
                duration: e.duration,
                updatedAt: e.updatedAt,
              };
            }
          }
        }
        return { ...current, entries };
      },
    },
  ),
);
