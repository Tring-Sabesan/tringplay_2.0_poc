"use client";

import { useCallback, useEffect, useState } from "react";

import type { RefObject } from "react";

/** Drives one `<video>`: plays only while `active`, tracks progress, loading and errors. */
export function useShortsPlayer(
  ref: RefObject<HTMLVideoElement | null>,
  { active, muted }: Readonly<{ active: boolean; muted: boolean }>,
) {
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(true);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // The `muted` attribute React renders does not update the live element reliably.
  useEffect(() => {
    if (ref.current) ref.current.muted = muted;
  }, [ref, muted]);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (!active) {
      video.pause();
      video.currentTime = 0;
      return;
    }
    // Browsers may refuse autoplay; the viewer can still tap to play.
    video.play().catch(() => setPaused(true));
  }, [ref, active]);

  const toggle = useCallback(() => {
    const video = ref.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => setFailed(true));
    else video.pause();
  }, [ref]);

  const seek = useCallback(
    (fraction: number) => {
      const video = ref.current;
      if (video && Number.isFinite(video.duration)) video.currentTime = fraction * video.duration;
    },
    [ref],
  );

  const retry = useCallback(() => {
    setFailed(false);
    setLoading(true);
    ref.current?.load();
    if (active) ref.current?.play().catch(() => setPaused(true));
  }, [ref, active]);

  // Props for the <video>; event handlers keep the state above in step with the element.
  const videoProps = {
    onTimeUpdate: () => {
      const v = ref.current;
      if (v && v.duration > 0) setProgress(v.currentTime / v.duration);
    },
    onPlay: () => setPaused(false),
    onPause: () => setPaused(true),
    onWaiting: () => setLoading(true),
    onCanPlay: () => setLoading(false),
    onPlaying: () => setLoading(false),
    onError: () => {
      setLoading(false);
      setFailed(true);
    },
  };

  return { progress, paused, loading, failed, toggle, seek, retry, videoProps };
}
