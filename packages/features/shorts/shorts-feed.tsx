"use client";

import { RotateCcw } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ShortsActions } from "./shorts-actions";
import { SHORTS } from "./shorts-data";
import { ShortsInfo } from "./shorts-info";
import { ShortsPlayer } from "./shorts-player";
import { useShortsFeed } from "./use-shorts-feed";

/**
 * Full-screen vertical feed. Native scroll-snap gives touch swipe and wheel navigation, an
 * IntersectionObserver finds the active short, and arrow keys move between them.
 */
export function ShortsFeed() {
  const feed = useShortsFeed(SHORTS);
  const { items, activeIndex, setActiveIndex } = feed;
  const scroller = useRef<HTMLDivElement>(null);
  const [toast, setToast] = useState<string | null>(null);
  const total = items.length;

  const goTo = useCallback((index: number) => {
    const el = scroller.current?.children[index];
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveIndex(Number((e.target as HTMLElement).dataset.index));
        }
      },
      { root, threshold: 0.6 },
    );
    for (const child of Array.from(root.children)) io.observe(child);
    return () => io.disconnect();
  }, [setActiveIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [role=slider]")) return;
      if (e.key === "ArrowDown" || e.key === "j") goTo(Math.min(total, activeIndex + 1));
      else if (e.key === "ArrowUp" || e.key === "k") goTo(Math.max(0, activeIndex - 1));
      else if (e.key === "m") feed.toggleMuted();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const share = async (id: string, title: string) => {
    const url = `${window.location.origin}/shorts?v=${id}`;
    try {
      if (navigator.share) await navigator.share({ title, url });
      else {
        await navigator.clipboard.writeText(url);
        setToast("Link copied");
      }
    } catch (error) {
      // The viewer closing the share sheet is not an error.
      if (!(error instanceof DOMException && error.name === "AbortError"))
        setToast("Could not share");
    }
  };

  return (
    <div className="relative h-[calc(100dvh-4rem)] bg-background">
      <div
        ref={scroller}
        className="h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain [scrollbar-width:none] motion-safe:scroll-smooth [&::-webkit-scrollbar]:hidden"
      >
        {items.map((short, i) => (
          <section
            key={short.id}
            data-index={i}
            aria-label={short.title}
            className="flex h-full snap-start snap-always items-stretch justify-center md:gap-4 md:py-3"
          >
            <div className="relative aspect-auto w-full overflow-hidden bg-secondary md:aspect-[9/16] md:w-auto md:rounded-lg card-glass:md:rounded-2xl card-soft:md:rounded-2xl card-panel:md:border card-panel:md:border-border card-chunky:md:rounded-3xl card-chunky:md:border-b-4 card-chunky:md:border-primary">
              <ShortsPlayer
                short={short}
                active={i === activeIndex}
                near={Math.abs(i - activeIndex) <= 1}
                muted={feed.muted}
                onToggleMuted={feed.toggleMuted}
              />
              <ShortsInfo short={short} />
              <div className="md:hidden">
                <ShortsActions
                  short={short}
                  onBookmark={() => feed.toggleBookmark(short.id)}
                  onShare={() => void share(short.id, short.title)}
                />
              </div>
            </div>
            <div className="hidden md:flex">
              <ShortsActions
                short={short}
                onBookmark={() => feed.toggleBookmark(short.id)}
                onShare={() => void share(short.id, short.title)}
              />
            </div>
          </section>
        ))}
        <section
          data-index={total}
          aria-label="End of shorts"
          className="grid h-full snap-start snap-always place-items-center text-center"
        >
          <div>
            <p className="font-heading text-lg font-bold">You are all caught up</p>
            <p className="mt-1 text-sm text-muted-foreground">That was the last short for now.</p>
            <button
              type="button"
              onClick={() => goTo(0)}
              className="tp-btn mt-4 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              <RotateCcw className="size-4" /> Watch again
            </button>
          </div>
        </section>
      </div>
      <p
        role="status"
        aria-live="polite"
        className="pointer-events-none absolute bottom-6 left-1/2 z-20 -translate-x-1/2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-opacity data-[show=false]:opacity-0"
        data-show={toast !== null}
      >
        {toast}
      </p>
    </div>
  );
}
