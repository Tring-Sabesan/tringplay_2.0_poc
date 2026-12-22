"use client";

import type { KeyboardEvent, MouseEvent } from "react";

/** Thin progress line along the bottom of a short; click or use arrow keys to seek. */
export function ShortsProgress({
  value,
  onSeek,
}: Readonly<{ value: number; onSeek: (fraction: number) => void }>) {
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const box = e.currentTarget.getBoundingClientRect();
    onSeek(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") onSeek(Math.min(1, value + 0.1));
    else if (e.key === "ArrowLeft") onSeek(Math.max(0, value - 0.1));
    else return;
    e.preventDefault();
    e.stopPropagation();
  };
  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label="Video progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(value * 100)}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className="group absolute inset-x-0 bottom-0 z-10 flex h-4 cursor-pointer items-end outline-none"
    >
      <div className="h-0.5 w-full bg-foreground/25 transition-[height] group-hover:h-1 group-focus-visible:h-1">
        <div className="h-full bg-foreground" style={{ width: `${value * 100}%` }} />
      </div>
    </div>
  );
}
