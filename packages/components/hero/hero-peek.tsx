import { cn } from "@tringplay/utilities";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { HeroProgress, HeroTextStack } from "./hero-parts";

import type { HeroVariantProps } from "./hero-parts";

const GAP = "1.25rem";

function SideArrow({ side, onClick }: Readonly<{ side: "left" | "right"; onClick: () => void }>) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous slide" : "Next slide"}
      className={cn(
        "tp-btn absolute top-1/2 z-20 grid size-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-foreground/15 bg-background/70 text-foreground backdrop-blur-md transition-transform hover:scale-110 sm:size-12",
        side === "left" ? "left-[clamp(8px,2vw,28px)]" : "right-[clamp(8px,2vw,28px)]",
      )}
    >
      <Icon className="size-5 sm:size-6" />
    </button>
  );
}

/**
 * Peek carousel: the current slide's artwork is shown whole in a rounded 16:9 card; its title,
 * description and buttons sit straight on the artwork (no panel, backdrop, gradient or tint over
 * the picture; the text has a shadow). The previous and next slides peek in at the sides (tap one to go there) and round
 * arrows sit mid-height on the left and right. On phones the card is too small for text, so the
 * text goes below it. The height follows the content, so `hero.height` is ignored.
 */
export function HeroPeek(props: Readonly<HeroVariantProps>) {
  const { hero, i, go } = props;
  const n = hero.slides.length;
  // `cur` is the position on an endless track (it can go past the ends). Each step moves every
  // card exactly one place, so a card that wraps around slides in from the edge instead of
  // jumping across the stage. `i` (the wrapped index) is what the rest of the hero uses.
  const mod = (v: number) => ((v % n) + n) % n;
  const [cur, setCur] = useState(i);
  if (mod(cur) !== i) {
    let d = i - mod(cur);
    if (d > n / 2) d -= n;
    else if (d < -n / 2) d += n;
    setCur(cur + d);
  }
  // Cards for the positions cur-2 … cur+2 (a small deck repeats its slides). Position 2 away is
  // invisible, so a card is already waiting there before it slides in.
  const positions = (n > 1 ? [-2, -1, 0, 1, 2].map((d) => cur + d) : [cur]).filter(
    (v) => hero.loop || (v >= 0 && v < n),
  );
  return (
    <div className="relative flex flex-col items-center gap-4 px-[clamp(16px,3vw,44px)] py-5 sm:py-7">
      {n > 1 && hero.arrows && (
        <>
          <SideArrow side="left" onClick={() => go(i - 1)} />
          <SideArrow side="right" onClick={() => go(i + 1)} />
        </>
      )}
      {/* The slot is the size of the current card; the other cards are positioned beside it. */}
      <div className="relative aspect-video w-[min(78%,56rem)]">
        {positions.map((v) => {
          const k = mod(v);
          const slide = hero.slides[k]!;
          const o = v - cur;
          const src = slide.image ?? hero.image;
          const active = o === 0;
          if (!src) return null;
          return (
            <button
              key={v}
              type="button"
              onClick={() => go(k)}
              tabIndex={active ? -1 : 0}
              aria-hidden={Math.abs(o) > 1}
              aria-label={active ? undefined : `Show ${slide.title}`}
              disabled={active}
              className={cn(
                "absolute inset-0 overflow-hidden rounded-3xl bg-secondary shadow-xl shadow-black/30 transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                active ? "cursor-default" : "cursor-pointer hover:opacity-70!",
                Math.abs(o) > 1
                  ? "pointer-events-none opacity-0"
                  : active
                    ? "opacity-100"
                    : "opacity-45",
              )}
              style={{
                transform: `translateX(calc(${o} * (100% + ${GAP}))) scale(${active ? 1 : 0.88})`,
              }}
            >
              <Image
                src={src}
                alt=""
                fill
                priority={o === 0}
                sizes="(min-width: 640px) 56rem, 78vw"
                className="object-cover"
                style={{ objectPosition: slide.imagePosition }}
              />
            </button>
          );
        })}
        {/* Text on the artwork (tablet and up), bottom-left. No panel or backdrop: a text shadow keeps it readable. */}
        <div className="pointer-events-none absolute inset-0 z-10 p-4 max-sm:hidden sm:p-6">
          <div className="pointer-events-auto absolute bottom-5 left-5 max-w-[min(28rem,calc(100%-2.5rem))] [text-shadow:0_1px_3px_rgb(0_0_0/0.85),0_2px_22px_rgb(0_0_0/0.6)] sm:bottom-8 sm:left-8 [&_a]:[text-shadow:none] [&_button]:[text-shadow:none]">
            <HeroTextStack {...props} align="left" />
          </div>
        </div>
      </div>
      {/* Phones: the card is too small for text, so it goes below. */}
      <HeroTextStack {...props} align="center" className="w-full max-w-[640px] sm:hidden" />
      <HeroProgress {...props} hero={{ ...hero, arrows: false, indicators: "dots" }} />
    </div>
  );
}
