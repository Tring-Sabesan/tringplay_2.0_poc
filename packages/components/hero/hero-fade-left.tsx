import { cn } from "@tringplay/utilities";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { HeroImageStack, HeroProgress, HeroTextStack } from "./hero-parts";

import type { HeroVariantProps } from "./hero-parts";

function EdgeArrow({ side, onClick }: Readonly<{ side: "left" | "right"; onClick: () => void }>) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous slide" : "Next slide"}
      className={cn(
        "absolute inset-y-0 z-10 grid w-12 cursor-pointer place-items-center text-foreground/70 opacity-0 transition-opacity group-hover/hero:opacity-100 hover:bg-background/30 hover:text-foreground focus-visible:opacity-100 max-sm:hidden",
        side === "left" ? "left-0" : "right-0",
      )}
    >
      <Icon className="size-9" strokeWidth={1.5} />
    </button>
  );
}

/**
 * Catalogue-style hero: the artwork fills the stage and dissolves into the page on the left and
 * at the bottom, text sits bottom-left, slides change with tall edge arrows (shown on hover) and
 * small dot indicators. Same slides and options as `cinematic`; only the layout differs.
 */
export function HeroFadeLeft(props: Readonly<HeroVariantProps>) {
  const { hero, go, i } = props;
  const multiple = hero.slides.length > 1;
  return (
    <div className="group/hero absolute inset-0">
      <div className="absolute inset-0 bg-background" />
      <div className="absolute inset-y-0 right-0 w-full sm:w-[78%]">
        <HeroImageStack hero={hero} i={i} sizes="(min-width: 640px) 78vw, 100vw" />
      </div>
      <div className="absolute inset-0 bg-linear-to-r from-background from-[22%] via-background/70 via-[40%] to-transparent to-[78%] max-sm:from-background/70 max-sm:via-background/60" />
      <div className="absolute inset-0 bg-linear-to-t from-background from-6% via-background/55 via-28% to-transparent to-65% max-sm:via-background/75 max-sm:via-45%" />
      {multiple && hero.arrows && (
        <>
          <EdgeArrow side="left" onClick={() => go(i - 1)} />
          <EdgeArrow side="right" onClick={() => go(i + 1)} />
        </>
      )}
      <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col justify-center gap-6 px-[clamp(16px,3vw,44px)] py-8">
        <HeroTextStack {...props} align="left" className="max-w-[560px]" />
        <HeroProgress {...props} hero={{ ...hero, arrows: false, indicators: "dots" }} />
      </div>
    </div>
  );
}
