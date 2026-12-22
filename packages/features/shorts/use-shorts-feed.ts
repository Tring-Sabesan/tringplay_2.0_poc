"use client";

import { useCallback, useState } from "react";

import type { Short } from "./shorts-types";

/** Local state of the feed: bookmarks, the active short and sound. */
export function useShortsFeed(initial: Short[]) {
  const [items, setItems] = useState<Short[]>(initial);
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);

  const toggleBookmark = useCallback(
    (id: string) =>
      setItems((all) =>
        all.map((s) => (s.id === id ? { ...s, isBookmarked: !s.isBookmarked } : s)),
      ),
    [],
  );

  return {
    items,
    activeIndex,
    setActiveIndex,
    muted,
    toggleMuted: useCallback(() => setMuted((m) => !m), []),
    toggleBookmark,
  };
}
