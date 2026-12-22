"use client";

import { useHeroCarousel, useSettingsStore } from "@tringplay/hooks";
import { cn } from "@tringplay/utilities";
import { useRef } from "react";

import type { HeroConfig } from "@tringplay/schemas";

import { HeroCinematic } from "./hero-cinematic";
import { HeroEditorial } from "./hero-editorial";
import { HeroFadeLeft } from "./hero-fade-left";
import { HeroPeek } from "./hero-peek";
import { HeroThumbnails } from "./hero-thumbnails";
import { HeroTilt } from "./hero-tilt";

import type { HeroVariantProps } from "./hero-parts";
import type { ComponentType, KeyboardEvent, PointerEvent } from "react";

/** `hero.layout` in the client's JSON selects one of these. Add a variant here + in the schema. */
const VARIANTS: Record<HeroConfig["layout"], ComponentType<HeroVariantProps>> = {
  cinematic: HeroCinematic,
  "fade-left": HeroFadeLeft,
  thumbnails: HeroThumbnails,
  peek: HeroPeek,
  editorial: HeroEditorial,
  tilt: HeroTilt,
};

/** `hero.height`. Fixed per preset, so the hero never resizes between slides. */
const HEIGHT: Record<HeroConfig["height"], string> = {
  sm: "h-[300px] sm:h-[360px]",
  md: "h-[640px] sm:h-[540px]",
  lg: "h-[720px] sm:h-[640px]",
  screen: "h-[calc(100svh-57px)] min-h-[520px]",
};

/**
 * `fade-left` and `thumbnails` layouts: the height follows the window (header 57px, plus a 56px peek of the first rail)
 * with a floor so the text always fits and a cap so it never gets huge on large monitors.
 */
const WINDOW_HEIGHT: Record<HeroConfig["height"], string> = {
  sm: HEIGHT.sm,
  md: "h-[clamp(480px,calc(100svh-57px-56px),600px)]",
  lg: "h-[clamp(520px,calc(100svh-57px-56px),760px)]",
  screen: HEIGHT.screen,
};

const SWIPE_PX = 50;

/**
 * Reusable hero slider. Everything about it (slides, layout, transition, height, alignment,
 * autoplay, loop, arrows, indicators) comes from the `hero` object, which any template can pass:
 * it reads no client config itself. This component owns the carousel state, touch swipe and
 * arrow keys; the variant only decides how slides are laid out.
 */
export function Hero({ hero, className }: Readonly<{ hero: HeroConfig; className?: string }>) {
  const settingsAutoplay = useSettingsStore((s) => s.autoplayHero);
  const { i, paused, playing, go, pauseProps } = useHeroCarousel(hero.slides.length, {
    autoplay: hero.autoplay && settingsAutoplay,
    intervalMs: hero.autoplayMs,
    loop: hero.loop,
    pauseOnHover: hero.pauseOnHover,
  });
  const Variant = VARIANTS[hero.layout];

  const swipeFrom = useRef<number | null>(null);
  const onPointerDown = (e: PointerEvent) => {
    swipeFrom.current = e.pointerType === "mouse" ? null : e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeFrom.current === null) return;
    const dx = e.clientX - swipeFrom.current;
    swipeFrom.current = null;
    if (Math.abs(dx) >= SWIPE_PX) go(dx < 0 ? i + 1 : i - 1);
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") go(i - 1);
    if (e.key === "ArrowRight") go(i + 1);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured stories"
      className={cn(
        "relative touch-pan-y overflow-hidden hero-playful:rounded-b-2xl",
        hero.layout === "peek" || hero.layout === "editorial" || hero.layout === "tilt"
          ? "" // height follows the content
          : (hero.layout === "cinematic" ? HEIGHT : WINDOW_HEIGHT)[hero.height],
        className,
      )}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onKeyDown={onKeyDown}
      {...pauseProps}
    >
      <Variant hero={hero} i={i} paused={paused} playing={playing} go={go} />
    </section>
  );
}
