"use client";

import { cn } from "@tringplay/utilities";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { Badge, RoundButton } from "@tringplay/components/common";
import type { HeroConfig } from "@tringplay/schemas";

/** Props every hero variant receives. State lives in `Hero`; variants only lay things out. */
export type HeroVariantProps = {
  hero: HeroConfig;
  i: number;
  paused: boolean;
  /** False when autoplay is off (config, Settings, reduced motion, last slide without loop). */
  playing: boolean;
  go: (index: number) => void;
};

type Slide = HeroConfig["slides"][number];
type Align = "left" | "center";

/**
 * Per-slide images stacked in the nearest positioned parent. `hero.transition` picks the motion:
 * `fade` cross-fades with a slow zoom-out, `slide` moves slides in along the shortest path.
 * A slide without its own image falls back to `hero.image`.
 */
export function HeroImageStack({
  hero,
  i,
  sizes = "100vw",
}: Readonly<Pick<HeroVariantProps, "hero" | "i"> & { sizes?: string }>) {
  const n = hero.slides.length;
  const offset = (k: number) => {
    if (!hero.loop) return k - i;
    let r = (k - i) % n;
    if (r < 0) r += n;
    return r > n / 2 ? r - n : r;
  };
  return (
    <>
      {hero.slides.map((slide, k) => {
        const src = slide.image ?? hero.image;
        if (!src) return null;
        const active = k === i;
        const sliding = hero.transition === "slide";
        return (
          <div
            key={k}
            aria-hidden="true"
            className={cn(
              "absolute inset-0 motion-reduce:transition-none",
              sliding
                ? "transition-transform duration-700 ease-in-out"
                : cn(
                    "transition-[opacity,scale] duration-[1200ms] ease-out",
                    active ? "scale-100 opacity-100" : "scale-105 opacity-0",
                  ),
            )}
            style={sliding ? { transform: `translateX(${offset(k) * 100}%)` } : undefined}
          >
            <Image
              src={src}
              alt=""
              fill
              priority={k === 0}
              sizes={sizes}
              className="object-cover"
              style={{ objectPosition: slide.imagePosition }}
            />
          </div>
        );
      })}
    </>
  );
}

/** Text and button styling that goes with each hero `layout`. */
const LOOK: Record<
  HeroConfig["layout"],
  { cta: string; primary: string; secondary: string; title: string; eyebrow?: string }
> = {
  cinematic: { cta: "", primary: "", secondary: "", title: "" },
  "fade-left": {
    cta: "text-[15px]",
    primary: "px-7 py-3",
    secondary: "border-0 bg-foreground/15 hover:bg-foreground/25",
    title: "text-[clamp(34px,4.4vw,60px)] font-bold",
  },
  peek: {
    cta: "",
    primary: "px-7 py-3",
    secondary: "border-0 bg-foreground/15 hover:bg-foreground/25",
    title: "text-[clamp(24px,2.6vw,38px)] font-bold",
  },
  editorial: {
    cta: "rounded-full text-[15px]",
    primary: "px-7 py-3 ring-0",
    secondary: "border border-border bg-transparent hover:bg-foreground/10",
    title: "text-[clamp(44px,9.5vw,132px)] font-black tracking-tighter leading-[0.95]",
  },
  tilt: {
    cta: "rounded-full text-[15px] font-extrabold",
    primary: "px-7 py-3 ring-0 shadow-[0_4px_0_rgb(0_0_0/0.3)]",
    secondary: "border-0 bg-foreground/15 hover:bg-foreground/25",
    title: "text-[clamp(32px,4.6vw,60px)] font-black leading-[1.02]",
    eyebrow:
      "rounded-full bg-primary px-3 py-1 text-[11px] tracking-normal text-primary-foreground normal-case",
  },
  thumbnails: {
    cta: "rounded-full text-[15px]",
    primary: "px-8 py-3",
    secondary: "border-0 bg-foreground/15 backdrop-blur hover:bg-foreground/25",
    title: "text-[clamp(34px,4.6vw,64px)] font-black tracking-tighter",
  },
};

function SlideText({
  slide,
  align,
  large,
  layout,
  elements,
}: Readonly<{
  slide: Slide;
  align: Align;
  large: boolean;
  layout: HeroConfig["layout"];
  /** Which parts of the text show (template `hero_section.elements`). */
  elements: HeroConfig["elements"];
}>) {
  const center = align === "center";
  const look = LOOK[layout];
  const cta = cn(
    "tp-btn inline-flex cursor-pointer items-center gap-2 rounded-md font-semibold transition-colors hero-playful:rounded-lg hero-playful:font-bold hero-playful:shadow-lg hero-playful:shadow-black/25 hero-playful:transition-[transform,background-color,box-shadow] hero-playful:duration-200 hero-playful:hover:-translate-y-0.5 hero-playful:hover:scale-[1.03] hero-playful:active:translate-y-0 hero-playful:active:scale-100",
    large ? "px-8 py-3.5 text-sm" : "px-[18px] py-2.5 text-[13px]",
    look.cta,
  );
  const primary = cn(
    cta,
    "bg-primary text-primary-foreground hover:bg-primary/85 hero-playful:shadow-primary/40",
    large && "ring-4 ring-primary/25",
    look.primary,
  );
  const primaryContent = (
    <>
      <Play className="size-3.5 fill-current" />
      {slide.primary}
    </>
  );
  return (
    <>
      {elements.eyebrow.visible && (
        <div className={cn("mb-3 flex items-center gap-2.5", center && "justify-center")}>
          {slide.live && <Badge kind="live" />}
          <span
            className={cn(
              "text-[11px] font-bold tracking-widest text-primary uppercase",
              look.eyebrow,
            )}
          >
            {slide.channel}
          </span>
        </div>
      )}
      {elements.title.visible && (
        <h1
          className={cn(
            "mb-3.5 line-clamp-3 leading-[1.08] font-extrabold tracking-tight hero-playful:[text-shadow:0_2px_18px_rgb(0_0_0/0.45)]",
            large ? "text-[clamp(30px,4vw,52px)]" : "text-[clamp(28px,3.4vw,44px)]",
            look.title,
          )}
        >
          {slide.title}
        </h1>
      )}
      {elements.category.visible && (
        <div
          className={cn(
            "mb-[18px] flex items-center gap-2 text-xs text-muted-foreground",
            center && "justify-center",
          )}
        >
          <span className="font-semibold text-foreground">{slide.category}</span>
          <span className="size-[3px] rounded-full bg-muted-foreground" />
          <span>{slide.time}</span>
        </div>
      )}
      {elements.description.visible && (
        <p
          className={cn(
            "mb-6 line-clamp-3 max-w-[54ch] text-sm text-foreground/80",
            center && "mx-auto",
          )}
        >
          {slide.summary}
        </p>
      )}
      {(elements.primaryButton.visible || elements.secondaryButton.visible) && (
        <div className={cn("flex flex-wrap items-center gap-2.5", center && "justify-center")}>
          {elements.primaryButton.visible &&
            (slide.href ? (
              <Link href={slide.href} className={primary}>
                {primaryContent}
              </Link>
            ) : (
              <button type="button" className={primary}>
                {primaryContent}
              </button>
            ))}
          {elements.secondaryButton.visible && (
            <button
              type="button"
              className={cn(
                cta,
                "border border-foreground/15 bg-foreground/5 hover:bg-foreground/10",
                large && "px-6",
                look.secondary,
              )}
            >
              <ArrowRight className="size-3.5" />
              {slide.secondary}
            </button>
          )}
        </div>
      )}
    </>
  );
}

/**
 * All slides' text share one grid cell, so the tallest sets the size and the hero never
 * jumps. Inactive slides are faded out, `inert` and hidden from assistive tech.
 */
export function HeroTextStack({
  hero,
  i,
  paused,
  align = "left",
  large = false,
  className,
}: Readonly<
  Pick<HeroVariantProps, "hero" | "i" | "paused"> & {
    align?: Align;
    large?: boolean;
    className?: string;
  }
>) {
  return (
    <div className={cn("grid min-h-0", className)} aria-live={paused ? "polite" : "off"}>
      {hero.slides.map((slide, k) => {
        const active = k === i;
        return (
          <div
            key={k}
            inert={!active}
            aria-hidden={!active}
            className={cn(
              "col-start-1 row-start-1 transition-[opacity,translate] duration-700 ease-out motion-reduce:transition-none",
              align === "center" && "text-center",
              active
                ? "translate-y-0 opacity-100 delay-200"
                : "pointer-events-none translate-y-2 opacity-0",
            )}
          >
            <SlideText
              slide={slide}
              align={align}
              large={large}
              layout={hero.layout}
              elements={hero.elements}
            />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Indicators + prev/next, as configured by `hero.indicators` and `hero.arrows`. A progress bar
 * is only a visual: the autoplay clock lives in `useHeroCarousel`, and pausing pauses both.
 */
export function HeroProgress({
  hero,
  i,
  paused,
  playing,
  go,
  className,
}: Readonly<HeroVariantProps & { className?: string }>) {
  const n = hero.slides.length;
  if (n < 2 || (hero.indicators === "none" && !hero.arrows)) return null;
  return (
    <div className={cn("flex items-center gap-2", className)}>
      {hero.indicators !== "none" && (
        <div className={cn("flex gap-1.5", hero.arrows && "mr-2")}>
          {hero.slides.map((_, k) =>
            hero.indicators === "dots" ? (
              <button
                key={k}
                type="button"
                onClick={() => go(k)}
                aria-label={`Show slide ${k + 1} of ${n}`}
                aria-current={k === i}
                className={cn(
                  "size-2 cursor-pointer rounded-full p-0 transition-all",
                  k === i ? "w-5 bg-foreground" : "bg-foreground/30 hover:bg-foreground/60",
                )}
              />
            ) : (
              <button
                key={k}
                type="button"
                onClick={() => go(k)}
                aria-label={`Show slide ${k + 1} of ${n}`}
                aria-current={k === i}
                className="h-[3px] w-[30px] cursor-pointer overflow-hidden rounded-xs bg-foreground/20 p-0"
              >
                <span
                  // Re-keyed when it becomes active so the fill restarts from 0.
                  key={k === i ? `active-${i}` : k}
                  className={cn(
                    "block h-full bg-foreground",
                    k < i || (k === i && !playing) ? "w-full" : "w-0",
                    k === i && playing && "animate-progress-fill",
                  )}
                  style={{
                    animationDuration: `${hero.autoplayMs}ms`,
                    animationPlayState: paused ? "paused" : "running",
                  }}
                />
              </button>
            ),
          )}
        </div>
      )}
      {hero.arrows && (
        <>
          <RoundButton onClick={() => go(i - 1)} label="Previous slide">
            <ChevronLeft className="size-3.5" />
          </RoundButton>
          <RoundButton onClick={() => go(i + 1)} label="Next slide">
            <ChevronRight className="size-3.5" />
          </RoundButton>
        </>
      )}
    </div>
  );
}
