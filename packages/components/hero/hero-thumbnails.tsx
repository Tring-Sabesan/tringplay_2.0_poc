import { cn } from "@tringplay/utilities";
import Image from "next/image";

import { HeroImageStack, HeroTextStack } from "./hero-parts";

import type { HeroVariantProps } from "./hero-parts";

/**
 * Full-bleed artwork, text bottom-left, and a strip of the slides' own artwork bottom-right that
 * acts as the slide picker (the active one is outlined). Same slides and options as `cinematic`.
 */
export function HeroThumbnails(props: Readonly<HeroVariantProps>) {
  const { hero, i, go } = props;
  const multiple = hero.slides.length > 1;
  return (
    <>
      <div className="absolute inset-0 bg-background" />
      <HeroImageStack hero={hero} i={i} />
      <div className="absolute inset-0 bg-linear-to-r from-background from-[8%] via-background/65 via-[38%] to-transparent to-[75%] max-sm:from-background/50 max-sm:via-background/55" />
      <div className="absolute inset-0 bg-linear-to-t from-background from-6% via-background/50 via-30% to-transparent to-65% max-sm:via-background/75 max-sm:via-45%" />
      {/* Playful look: colourful glows over the artwork (invisible in the classic look). */}
      <div className="absolute inset-0 hidden bg-[radial-gradient(ellipse_at_85%_15%,color-mix(in_oklab,var(--sky)_32%,transparent),transparent_55%),radial-gradient(ellipse_at_10%_100%,color-mix(in_oklab,var(--primary)_28%,transparent),transparent_60%)] hero-playful:block" />
      <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col justify-end gap-6 px-[clamp(16px,3vw,44px)] pb-8 sm:flex-row sm:items-end sm:justify-between sm:pb-12">
        <HeroTextStack {...props} align="left" large className="max-w-[600px]" />
        {multiple && (
          <div
            className="flex shrink-0 gap-2.5 max-sm:hidden"
            role="group"
            aria-label="Choose slide"
          >
            {hero.slides.map((slide, k) => {
              const src = slide.image ?? hero.image;
              const active = k === i;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => go(k)}
                  aria-label={`Show ${slide.title}`}
                  aria-current={active}
                  className={cn(
                    "relative aspect-video w-28 cursor-pointer overflow-hidden rounded-lg bg-secondary opacity-60 ring-2 ring-transparent transition-[opacity,box-shadow,scale] duration-300 hover:opacity-100 lg:w-36 hero-playful:rounded-xl",
                    active && "scale-105 opacity-100 ring-foreground hero-playful:ring-sun",
                  )}
                >
                  {src && (
                    <Image
                      src={src}
                      alt=""
                      fill
                      sizes="144px"
                      className="object-cover"
                      style={{ objectPosition: slide.imagePosition }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
