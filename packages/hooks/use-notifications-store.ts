"use client";

import { resolveClientId } from "@tringplay/core";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type NotificationsState = {
  /** `kind/slug` of upcoming events the viewer asked to be reminded about. */
  reminders: string[];
  /** Ids of notifications already seen. */
  read: string[];
};

export type NotificationsActions = {
  toggleReminder: (key: string) => void;
  markRead: (ids: string[]) => void;
};

const MAX_READ = 200;

/** Reminders and read state, saved in this browser only. Nothing is pushed to the device. */
export const useNotificationsStore = create<NotificationsState & NotificationsActions>()(
  persist(
    (set) => ({
      reminders: [],
      read: [],
      toggleReminder: (key) =>
        set((s) => ({
          reminders: s.reminders.includes(key)
            ? s.reminders.filter((k) => k !== key)
            : [...s.reminders, key],
        })),
      markRead: (ids) => set((s) => ({ read: [...new Set([...s.read, ...ids])].slice(-MAX_READ) })),
    }),
    {
      name: `tringplay:notifications:${resolveClientId()}`,
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (s): NotificationsState => ({ reminders: s.reminders, read: s.read }),
      merge: (stored, current) => {
        const v = (stored ?? {}) as Partial<Record<keyof NotificationsState, unknown>>;
        const strings = (x: unknown) =>
          Array.isArray(x) ? x.filter((i): i is string => typeof i === "string") : [];
        return { ...current, reminders: strings(v.reminders), read: strings(v.read) };
      },
    },
  ),
);
