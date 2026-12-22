import { cn } from "@tringplay/utilities";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { SectionOf } from "@tringplay/schemas";

import type { CSSProperties, ReactNode } from "react";

type Ad = SectionOf<"ad">;

/** Banner height by size preset (phone / `sm` and up). */
const BANNER_HEIGHT = {
  sm: "h-[104px] sm:h-[128px]",
  md: "h-[176px] sm:h-[220px]",
  lg: "h-[240px] sm:h-[320px]",
} as const;

/** Image-area height of a card by size preset. */
const CARD_IMAGE = {
  sm: "aspect-[21/9] sm:aspect-auto sm:min-h-[132px]",
  md: "aspect-video sm:aspect-auto sm:min-h-[200px]",
  lg: "aspect-video sm:aspect-auto sm:min-h-[280px]",
} as const;

/** Wraps the promo in a link when it has an `href`; external links open in a new tab. */
function AdLink({
  href,
  label,
  className,
  children,
}: Readonly<{
  href?: string;
  label: string;
  className: string;
  children: ReactNode;
}>) {
  if (!href) return <div className={className}>{children}</div>;
  if (href.startsWith("/")) {
    return (
      <Link href={href} aria-label={label} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="sponsored noopener noreferrer"
      aria-label={label}
      className={className}
    >
      {children}
    </a>
  );
}

function AdImage({ ad, sizes }: Readonly<{ ad: Ad; sizes: string }>) {
  if (!ad.image) return null;
  return (
    <Image
      src={ad.image}
      alt=""
      fill
      sizes={sizes}
      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
      style={{ objectPosition: ad.imagePosition }}
    />
  );
}

/** The disclosure tag, so a promo is never mistaken for content. */
function SponsorTag({ ad }: Readonly<{ ad: Ad }>) {
  return (
    <span className="inline-flex w-fit items-center rounded-sm border border-border bg-background/70 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-muted-foreground uppercase backdrop-blur-sm">
      {ad.sponsor ?? "Ad"}
    </span>
  );
}

function AdText({ ad, className }: Readonly<{ ad: Ad; className?: string }>) {
  return (
    <div className={cn("flex min-w-0 flex-col items-start gap-2", className)}>
      <SponsorTag ad={ad} />
      {ad.heading && (
        <p
          className={cn(
            "leading-tight font-extrabold tracking-tight",
            ad.size === "sm" ? "text-base sm:text-xl" : "text-xl sm:text-3xl",
          )}
        >
          {ad.heading}
        </p>
      )}
      {ad.body && ad.size !== "sm" && (
        <p className="line-clamp-2 max-w-[52ch] text-sm text-foreground/80">{ad.body}</p>
      )}
      {ad.cta && (
        <span className="tp-btn mt-1 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-[13px] font-semibold text-primary-foreground transition-opacity group-hover:opacity-90">
          {ad.cta}
          <ArrowRight className="size-3.5" />
        </span>
      )}
    </div>
  );
}

/** `tone: "solid"`: a block of the primary colour with big type and a button, no picture. */
function SolidAd({ ad }: Readonly<{ ad: Ad }>) {
  return (
    <section aria-label={ad.title} className="py-5">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <AdLink
          href={ad.href}
          label={ad.heading ?? ad.title}
          className="group flex flex-col gap-6 overflow-hidden rounded-[28px] bg-primary p-7 text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-row sm:items-center sm:justify-between sm:p-12"
        >
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.2em] uppercase opacity-80">
              {ad.sponsor ?? "Ad"}
            </p>
            {ad.heading && (
              <p className="mt-3 text-5xl leading-none font-black tracking-tighter sm:text-7xl">
                {ad.heading}
              </p>
            )}
            {ad.body && (
              <p className="mt-3 max-w-[52ch] text-sm font-medium opacity-80 sm:text-base">
                {ad.body}
              </p>
            )}
          </div>
          {ad.cta && (
            <span className="tp-btn inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-background px-6 py-3 text-sm font-bold text-foreground transition-opacity group-hover:opacity-90 sm:self-center">
              {ad.cta}
              <ArrowRight className="size-4" />
            </span>
          )}
        </AdLink>
      </div>
    </section>
  );
}

/**
 * A promotional placement between home sections. Position, visibility and order come from where the
 * section sits in `client.json` (`enabled`, `order`); look and size come from `layout` and `size`.
 */
export function AdSection({ section: ad }: Readonly<{ section: Ad }>) {
  const frame =
    "group relative block overflow-hidden rounded-xl border border-border bg-linear-to-br from-secondary to-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  const ratio = ad.aspectRatio ? ({ "--ad-ratio": ad.aspectRatio } as CSSProperties) : undefined;

  if (ad.tone === "solid") return <SolidAd ad={ad} />;

  return (
    <section aria-label={ad.title} className="py-5">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        {ad.layout === "banner" ? (
          <AdLink
            href={ad.href}
            label={ad.heading ?? ad.title}
            className={cn(
              frame,
              BANNER_HEIGHT[ad.size],
              ad.aspectRatio && "sm:aspect-(--ad-ratio) sm:h-auto",
            )}
          >
            <div className="absolute inset-0" style={ratio}>
              <AdImage ad={ad} sizes="(min-width: 1440px) 1352px, 100vw" />
            </div>
            <div className="absolute inset-0 bg-linear-to-r from-background/90 via-background/55 to-transparent" />
            <div className="relative flex h-full max-w-[640px] flex-col justify-center p-5 sm:p-9">
              <AdText ad={ad} />
            </div>
          </AdLink>
        ) : (
          <AdLink
            href={ad.href}
            label={ad.heading ?? ad.title}
            className={cn(frame, "grid bg-card sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]")}
          >
            <div
              className={cn(
                "relative bg-linear-to-br from-secondary to-card",
                CARD_IMAGE[ad.size],
                ad.imageSide === "right" && "sm:order-2",
              )}
            >
              <AdImage ad={ad} sizes="(min-width: 640px) 45vw, 100vw" />
            </div>
            <div className="flex items-center p-5 sm:p-9">
              <AdText ad={ad} />
            </div>
          </AdLink>
        )}
      </div>
    </section>
  );
}
