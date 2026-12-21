"use client";

import { Pause, Play, RotateCw, Volume2, VolumeX } from "lucide-react";
import { useRef } from "react";

import { ShortsProgress } from "./shorts-progress";
import { useShortsPlayer } from "./use-shorts-player";

import type { Short } from "./shorts-types";

/**
 * One short's video. The element only exists for the active short and its neighbours, so the next
 * one is already buffered when the viewer swipes, and only the active one ever plays.
 */
export function ShortsPlayer({
  short,
  active,
  near,
  muted,
  onToggleMuted,
}: Readonly<{
  short: Short;
  active: boolean;
  near: boolean;
  muted: boolean;
  onToggleMuted: () => void;
}>) {
  const ref = useRef<HTMLVideoElement>(null);
  const { progress, paused, loading, failed, toggle, seek, retry, videoProps } = useShortsPlayer(
    ref,
    { active, muted },
  );

  return (
    <>
      {near && (
        <video
          ref={ref}
          src={short.videoUrl}
          poster={short.thumbnail ?? undefined}
          loop
          playsInline
          muted={muted}
          preload={active ? "auto" : "metadata"}
          onClick={toggle}
          aria-label={short.title}
          className="absolute inset-0 size-full cursor-pointer object-cover"
          {...videoProps}
        />
      )}
      {active && loading && !failed && (
        <span
          role="status"
          aria-label="Loading video"
          className="pointer-events-none absolute inset-0 grid place-items-center"
        >
          <span className="size-9 rounded-full border-2 border-foreground/30 border-t-foreground motion-safe:animate-spin" />
        </span>
      )}
      {active && paused && !loading && !failed && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="grid size-16 place-items-center rounded-full bg-background/50 backdrop-blur-sm">
            <Play className="size-8 fill-foreground text-foreground" />
          </span>
        </span>
      )}
      {failed && (
        <div className="absolute inset-0 z-10 grid place-items-center bg-background/70 text-center">
          <div>
            <p className="text-sm font-semibold">This video could not be played.</p>
            <button
              type="button"
              onClick={retry}
              className="tp-btn mt-3 inline-flex items-center gap-2 rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background"
            >
              <RotateCw className="size-4" /> Try again
            </button>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onToggleMuted}
        aria-label={muted ? "Unmute" : "Mute"}
        aria-pressed={!muted}
        className="tp-btn absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-background/50 text-foreground backdrop-blur-sm hover:bg-background/70"
      >
        {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
      </button>
      <button
        type="button"
        onClick={toggle}
        aria-label={paused ? "Play" : "Pause"}
        className="sr-only focus-visible:not-sr-only focus-visible:absolute focus-visible:top-3 focus-visible:left-3 focus-visible:z-10 focus-visible:grid focus-visible:size-9 focus-visible:place-items-center focus-visible:rounded-full focus-visible:bg-background/70"
      >
        {paused ? <Play className="size-5" /> : <Pause className="size-5" />}
      </button>
      {active && <ShortsProgress value={progress} onSeek={seek} />}
    </>
  );
}
