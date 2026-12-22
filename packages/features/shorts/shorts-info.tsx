import { cn } from "@tringplay/utilities";

import type { Short } from "./shorts-types";

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function Avatar({
  name,
  image,
  className,
}: Readonly<{ name: string; image?: string | null; className?: string }>) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground",
        className,
      )}
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element -- optional avatar from future data; host is unknown
        <img src={image} alt="" className="size-full object-cover" />
      ) : (
        initials(name)
      )}
    </span>
  );
}

/** Creator, title, description and hashtags laid over the bottom of a short. */
export function ShortsInfo({ short }: Readonly<{ short: Short }>) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-[5] bg-linear-to-t from-background/85 via-background/40 to-transparent px-4 pt-24 pr-16 pb-[max(1.25rem,env(safe-area-inset-bottom))] md:pr-4 card-glass:backdrop-blur-sm card-chunky:from-secondary/90 card-chunky:via-secondary/50">
      <div className="mb-2 flex items-center gap-2.5">
        <Avatar name={short.creatorName} image={short.creatorImage} className="size-9" />
        <span className="truncate font-heading text-sm font-semibold text-foreground">
          {short.creatorName}
        </span>
      </div>
      <h2 className="font-heading text-base leading-snug font-bold text-foreground">
        {short.title}
      </h2>
      <p className="mt-1 line-clamp-2 text-sm text-foreground/85">{short.description}</p>
      {short.hashtags.length > 0 && (
        <p className="mt-1.5 flex flex-wrap gap-x-2 text-sm font-medium text-primary">
          {short.hashtags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </p>
      )}
    </div>
  );
}
