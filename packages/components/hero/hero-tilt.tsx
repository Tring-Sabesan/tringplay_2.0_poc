import { cn } from "@tringplay/utilities";

import { HeroImageStack, HeroProgress, HeroTextStack } from "./hero-parts";

import type { HeroVariantProps } from "./hero-parts";

/**
 * Storybook card: one chunky rounded panel in the theme's secondary colour with a raised bottom
 * edge, the text on the left and the artwork as a tilted card on the right. A coral dot and a
 * primary-coloured quarter circle decorate it. On phones the artwork goes above the text. Height
 * follows the content, so `hero.height` is ignored.
 */
export function HeroTilt(props: Readonly<HeroVariantProps>) {
  const { hero, i } = props;
  return (
    <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-6 sm:py-8">
      <div className="relative isolate overflow-hidden rounded-[32px] border-b-[6px] border-black/30 bg-secondary">
        <span
          aria-hidden="true"
          className="absolute -bottom-6 -left-6 -z-10 size-16 rounded-full bg-primary sm:-bottom-12 sm:-left-12 sm:size-48"
        />
        <span
          aria-hidden="true"
          className="absolute top-4 left-[47%] -z-10 size-12 rounded-full bg-coral max-sm:hidden"
        />
        <div className="grid items-center gap-6 p-6 sm:grid-cols-2 sm:gap-10 sm:p-10 lg:px-14">
          <div className="order-2 sm:order-1">
            <HeroTextStack {...props} align="left" large className="relative" />
          </div>
          <div className="order-1 sm:order-2">
            <div
              className={cn(
                "relative aspect-[4/3] -rotate-0 overflow-hidden rounded-3xl bg-foreground/10 shadow-xl ring-4 shadow-black/30 ring-foreground/10 sm:rotate-3",
              )}
            >
              <HeroImageStack hero={hero} i={i} sizes="(min-width: 640px) 45vw, 90vw" />
            </div>
            <HeroProgress {...props} className="relative mt-6 justify-center sm:justify-end" />
          </div>
        </div>
      </div>
    </div>
  );
}
