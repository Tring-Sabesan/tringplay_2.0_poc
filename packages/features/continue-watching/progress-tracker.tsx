"use client";

import {
  DEFAULT_PROFILE_ID,
  isInProgress,
  useHydrated,
  useWatchProgressStore,
  watchKey,
} from "@tringplay/hooks";
import { useEffect } from "react";

import type { ContentKind } from "@tringplay/constants";

const SAVE_EVERY_MS = 5000;

const asMedia = (target: EventTarget | null) =>
  target instanceof HTMLMediaElement ? target : null;

/**
 * Renders nothing. On the watch page it saves where the viewer is (every few seconds, on pause and
 * at the end) and resumes from the saved spot. Media events do not bubble, so it listens in the
 * capture phase on the document and never has to touch the player. Live streams are not tracked.
 */
export function ProgressTracker({ kind, slug }: Readonly<{ kind: ContentKind; slug: string }>) {
  const ready = useHydrated(useWatchProgressStore);

  useEffect(() => {
    if (!ready || kind === "live") return;
    let lastSaved = 0;
    const key = () => watchKey(DEFAULT_PROFILE_ID, kind, slug);

    const resume = (media: HTMLMediaElement) => {
      const saved = useWatchProgressStore.getState().entries[key()];
      if (saved && isInProgress(saved) && media.duration > saved.position) {
        media.currentTime = saved.position;
      }
    };
    const save = (media: HTMLMediaElement) => {
      if (!Number.isFinite(media.duration) || media.duration <= 0) return;
      useWatchProgressStore.getState().record({
        profileId: DEFAULT_PROFILE_ID,
        kind,
        slug,
        position: media.currentTime,
        duration: media.duration,
      });
    };

    const onLoaded = (e: Event) => {
      const media = asMedia(e.target);
      if (media) resume(media);
    };
    const onTime = (e: Event) => {
      const media = asMedia(e.target);
      if (!media || Date.now() - lastSaved < SAVE_EVERY_MS) return;
      lastSaved = Date.now();
      save(media);
    };
    const onPause = (e: Event) => {
      const media = asMedia(e.target);
      if (media && !media.ended) save(media);
    };
    const onEnded = () => useWatchProgressStore.getState().remove(key());

    document.addEventListener("loadedmetadata", onLoaded, true);
    document.addEventListener("timeupdate", onTime, true);
    document.addEventListener("pause", onPause, true);
    document.addEventListener("ended", onEnded, true);
    // The player may have loaded before the saved positions did.
    for (const media of document.querySelectorAll("video, audio")) {
      if (media instanceof HTMLMediaElement && media.readyState >= 1 && media.currentTime < 1) {
        resume(media);
      }
    }
    return () => {
      document.removeEventListener("loadedmetadata", onLoaded, true);
      document.removeEventListener("timeupdate", onTime, true);
      document.removeEventListener("pause", onPause, true);
      document.removeEventListener("ended", onEnded, true);
    };
  }, [ready, kind, slug]);

  return null;
}
