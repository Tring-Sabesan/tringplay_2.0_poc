import { cn } from "@tringplay/utilities";

import { HeroImageStack, HeroProgress, HeroTextStack } from "./hero-parts";

import type { HeroVariantProps } from "./hero-parts";

/**
 * Full-bleed image with a gradient overlay. `hero.align` left: content on the left over a
 * left-to-right gradient. `center`: content centred over an even tint.
 */
export function HeroCinematic(props: Readonly<HeroVariantProps>) {
  const center = props.hero.align === "center";
  return (
    <>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_30%,var(--secondary)_0%,var(--card)_55%,var(--background)_100%)]" />
      <HeroImageStack hero={props.hero} i={props.i} />
      <div
        className={cn(
          "absolute inset-0",
          center
            ? "bg-background/55"
            : "bg-linear-to-r from-background via-background/75 to-background/20",
        )}
      />
      <div className="absolute inset-0 bg-linear-to-t from-background to-transparent to-35%" />
      <div className="relative mx-auto flex h-full w-full max-w-[1440px] flex-col justify-between gap-7 px-[clamp(16px,3vw,44px)] pt-8 pb-10 sm:pt-14">
        <HeroTextStack
          {...props}
          align={props.hero.align}
          className={cn("max-w-[620px]", center && "my-auto self-center")}
        />
        <HeroProgress {...props} className={center ? "self-center" : "self-end"} />
      </div>
    </>
  );
}
