import { cn } from "@tringplay/utilities";
import { Play } from "lucide-react";
import Link from "next/link";

import { MotionPreview, Thumb } from "@tringplay/components/common";

import type { ReactNode } from "react";

const ASPECT = {
  video: "",
  square: "aspect-square rounded-xl",
  wide: "aspect-[16/10]",
  portrait: "aspect-[2/3]",
} as const;

export type ContentCardProps = Readonly<{
  href?: string;
  image?: string;
  /** Poster shape: 16:9 (default), 1:1, 16:10, 2:3. */
  aspect?: keyof typeof ASPECT;
  sizes?: string;
  thumbClassName?: string;
  /** Muted clip that plays over the poster on hover (see `motionThumbnails` in client.json). */
  preview?: string;
  /** On the poster: badges, lock, rank, progress, play button. Keep it non-interactive. */
  overlay?: ReactNode;
  /** Above the title: category, show, type. */
  eyebrow?: ReactNode;
  title: string;
  titleLines?: 1 | 2;
  /** Below the title. */
  meta?: ReactNode;
  /** Beside the text, outside the card link: a button such as "Remind me". */
  footer?: ReactNode;
}>;

/**
 * The one poster card. Cards differ only in poster shape and in what they put in the overlay,
 * eyebrow, meta and footer slots (see StoryCard, ChannelCard, ...). The whole card is a single
 * link: the title link stretches over it, so a footer button sits above it and stays clickable.
 */
export function ContentCard({
  href = "#",
  image,
  aspect = "video",
  sizes,
  thumbClassName,
  preview,
  overlay,
  eyebrow,
  title,
  titleLines = 2,
  meta,
  footer,
}: ContentCardProps) {
  return (
    <div className="group relative min-w-0 card-panel:rounded-xl card-panel:border card-panel:border-border card-panel:bg-card card-panel:p-2 card-panel:transition-[background-color,border-color,box-shadow] card-panel:duration-300 card-panel:focus-within:border-primary/70 card-panel:hover:border-primary/70 card-panel:hover:bg-secondary card-panel:hover:shadow-lg card-panel:hover:shadow-black/40 card-chunky:rounded-[28px] card-chunky:border-b-[6px] card-chunky:border-black/30 card-chunky:bg-card card-chunky:p-3 card-chunky:transition-transform card-chunky:duration-200 card-chunky:hover:-translate-y-1">
      <Thumb
        src={image}
        sizes={sizes}
        className={cn(ASPECT[aspect], "card-chunky:rounded-2xl", thumbClassName)}
      >
        {preview && <MotionPreview src={preview} />}
        {overlay}
        {/* Prime style: shade and a play button rise in on hover or keyboard focus. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-linear-to-t from-background/85 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 card-play:block"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-2.5 left-2.5 hidden size-9 translate-y-1 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-[opacity,translate] duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 card-play:grid"
        >
          <Play className="size-4 fill-current" />
        </span>
        {/* Hotstar style: dimmed poster with a centred glass play button on hover or focus. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden place-items-center bg-background/40 opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 card-glass:grid"
        >
          <span className="grid size-12 place-items-center rounded-full bg-foreground/20 text-foreground backdrop-blur-md">
            <Play className="size-5 fill-current" />
          </span>
        </span>
        {/* Panel style: a small primary play button slides in at the corner on hover or focus. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 bottom-2 hidden size-8 translate-y-1 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition-[opacity,translate] duration-200 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 card-panel:grid"
        >
          <Play className="size-3.5 fill-current" />
        </span>
        {/* Chunky style: a round play button always on the poster. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden place-items-center card-chunky:grid"
        >
          <span className="grid size-12 place-items-center rounded-full bg-foreground text-secondary shadow-lg transition-transform duration-200 group-hover:scale-110">
            <Play className="size-5 fill-current" />
          </span>
        </span>
        {/* Soft style: a gentle tint and a round sun-coloured play button that pops in. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden place-items-center bg-linear-to-t from-primary/25 to-transparent opacity-0 transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100 card-soft:grid"
        >
          <span className="grid size-12 scale-75 place-items-center rounded-full bg-sun text-background shadow-lg transition-transform duration-300 ease-out group-focus-within:scale-100 group-hover:scale-100">
            <Play className="size-5 fill-current" />
          </span>
        </span>
      </Thumb>
      <div
        className={cn(
          footer && "flex items-start justify-between gap-2.5",
          "card-panel:px-1 card-panel:pt-0.5 card-panel:pb-1",
        )}
      >
        <div className="min-w-0">
          {eyebrow}
          <Link
            href={href}
            transitionTypes={["nav-forward"]}
            className={cn(
              "block text-[13px] leading-snug font-semibold group-hover:underline group-hover:underline-offset-2 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring card-play:text-sm card-play:font-medium card-play:text-foreground/90 card-play:group-hover:text-foreground card-play:group-hover:no-underline card-glass:text-sm card-glass:font-semibold card-glass:group-hover:no-underline card-soft:font-heading card-soft:text-[15px] card-soft:font-bold card-soft:group-hover:no-underline card-panel:after:rounded-xl card-chunky:mt-3 card-chunky:font-heading card-chunky:text-base card-chunky:font-bold card-chunky:group-hover:no-underline",
              titleLines === 1 ? "line-clamp-1" : "line-clamp-2",
              !eyebrow && "mt-2",
            )}
          >
            {title}
          </Link>
          {meta}
        </div>
        {footer && <div className="relative z-10 shrink-0">{footer}</div>}
      </div>
    </div>
  );
}
