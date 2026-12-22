import { cn } from "@tringplay/utilities";
import { Bookmark, Share2 } from "lucide-react";

import type { Short } from "./shorts-types";
import type { ReactNode } from "react";

function Action({
  label,
  pressed,
  onClick,
  children,
}: Readonly<{ label: string; pressed?: boolean; onClick: () => void; children: ReactNode }>) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="tp-btn group grid size-11 place-items-center rounded-full bg-foreground/15 text-foreground backdrop-blur-sm transition hover:bg-foreground/25 active:scale-90 motion-reduce:transition-none"
    >
      {children}
    </button>
  );
}

/** Bookmark and share. On phones they float over the video's right edge. */
export function ShortsActions({
  short,
  onBookmark,
  onShare,
}: Readonly<{ short: Short; onBookmark: () => void; onShare: () => void }>) {
  return (
    <div className="absolute right-2 bottom-24 z-10 flex flex-col items-center gap-4 md:static md:self-end md:pb-6">
      <Action
        label={short.isBookmarked ? "Remove bookmark" : "Bookmark"}
        pressed={short.isBookmarked}
        onClick={onBookmark}
      >
        <Bookmark className={cn("size-6", short.isBookmarked && "fill-foreground")} />
      </Action>
      <Action label="Share" onClick={onShare}>
        <Share2 className="size-6" />
      </Action>
    </div>
  );
}
