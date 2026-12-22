import { cn } from "@tringplay/utilities";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { HeroImageStack, HeroTextStack } from "./hero-parts";

import type { HeroVariantProps } from "./hero-parts";

const pad = (v: number) => String(v).padStart(2, "0");

/**
 * Magazine style: a small "Featured 01 / 03" line, a huge centred title with its text and
 * buttons, then the artwork as a wide rounded card. Below it: slide bars, the next title and
 * round arrows. Height follows the content.
 */
export function HeroEditorial(props: Readonly<HeroVariantProps>) {
  const { hero, i, go } = props;
  const n = hero.slides.length;
  const slide = hero.slides[i];
  const next = hero.slides[(i + 1) % n];
  // The line above the title carries the category, so the text stack skips its own.
  const text = {
    ...hero,
    elements: { ...hero.elements, eyebrow: { visible: false }, category: { visible: false } },
  };
  return (
    <div className="mx-auto flex max-w-[1440px] flex-col px-[clamp(16px,3vw,44px)] pt-8 pb-6 sm:pt-12">
      {slide && (
        <p className="text-center text-[11px] font-semibold tracking-[0.25em] text-muted-foreground uppercase">
          Featured <span className="text-primary">{pad(i + 1)}</span> / {pad(n)}
          {slide.category && <> · {slide.category}</>}
        </p>
      )}
      <HeroTextStack {...props} hero={text} align="center" large className="mt-3" />
      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-[28px] bg-card sm:aspect-[21/9]">
        <HeroImageStack hero={hero} i={i} sizes="(min-width: 1440px) 1352px, 100vw" />
      </div>
      {n > 1 && (
        <div className="mt-5 flex items-center justify-between gap-4">
          {hero.indicators !== "none" ? (
            <div className="flex gap-1.5">
              {hero.slides.map((_, k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={`Show slide ${k + 1} of ${n}`}
                  aria-current={k === i}
                  className={cn(
                    "h-[3px] w-8 cursor-pointer rounded-full p-0 transition-colors",
                    k === i ? "bg-primary" : "bg-foreground/20 hover:bg-foreground/40",
                  )}
                />
              ))}
            </div>
          ) : (
            <span />
          )}
          {next && (
            <p className="truncate text-xs text-muted-foreground max-sm:hidden">
              Next: <span className="text-foreground">{next.title}</span>
            </p>
          )}
          {hero.arrows ? (
            <div className="flex gap-2">
              {(["left", "right"] as const).map((side) => (
                <button
                  key={side}
                  type="button"
                  onClick={() => go(side === "left" ? i - 1 : i + 1)}
                  aria-label={side === "left" ? "Previous slide" : "Next slide"}
                  className="tp-btn grid size-10 cursor-pointer place-items-center rounded-full border border-border text-foreground transition-colors hover:bg-foreground/10"
                >
                  {side === "left" ? (
                    <ChevronLeft className="size-4" />
                  ) : (
                    <ChevronRight className="size-4" />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <span />
          )}
        </div>
      )}
    </div>
  );
}
