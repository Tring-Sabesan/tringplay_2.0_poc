"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type HeroCarouselOptions = {
  autoplay: boolean;
  intervalMs: number;
  loop: boolean;
  pauseOnHover: boolean;
};

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const subscribeReducedMotion = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCED_MOTION);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

/**
 * Active slide, pause state and the autoplay clock for a slider. The clock keeps the time left
 * on the current slide while paused, so a progress bar paused by CSS and this timer stay in step.
 * Autoplay never runs with reduced motion, with a single slide, or past the last slide without `loop`.
 */
export function useHeroCarousel(count: number, options: HeroCarouselOptions) {
  const { autoplay, intervalMs, loop, pauseOnHover } = options;
  const [i, setI] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

  const go = useCallback(
    (n: number) => setI(loop ? ((n % count) + count) % count : Math.min(Math.max(n, 0), count - 1)),
    [count, loop],
  );

  const paused = (pauseOnHover && hovered) || focused;
  const playing = autoplay && !reduced && count > 1 && (loop || i < count - 1);

  const remaining = useRef(intervalMs);
  useEffect(() => {
    remaining.current = intervalMs;
  }, [i, intervalMs]);
  useEffect(() => {
    if (!playing || paused) return;
    const startedAt = Date.now();
    const timer = setTimeout(() => go(i + 1), remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - startedAt));
    };
  }, [i, paused, playing, go]);

  const pauseProps = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
  };
  return { i, paused, playing, go, pauseProps };
}
