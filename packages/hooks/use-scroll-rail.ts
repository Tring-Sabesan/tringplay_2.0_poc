"use client";

import { useCallback, useRef } from "react";

/** Horizontal rail with prev/next buttons that scroll by 80% of the visible width. */
export function useScrollRail() {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = useCallback((dir: 1 | -1) => {
    const el = ref.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  }, []);
  const prev = useCallback(() => scroll(-1), [scroll]);
  const next = useCallback(() => scroll(1), [scroll]);
  return { ref, prev, next };
}
