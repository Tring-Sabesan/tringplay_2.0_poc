import { cn } from "@tringplay/utilities";
import { Headphones, Play } from "lucide-react";
import Link from "next/link";

import { Badge, Thumb } from "@tringplay/components/common";
import type { ContentDetail } from "@tringplay/types";

/** Compact horizontal row for "Up next" / "More episodes" lists on the details page. */
export function ContentRow({ content, href }: Readonly<{ content: ContentDetail; href: string }>) {
  const square = content.kind === "podcast";
  const subtitle =
    content.kind === "podcast"
      ? `${content.show} · ${content.episode}`
      : content.kind === "live"
        ? content.status === "live"
          ? `${content.channelName ?? "Live"} · ${content.watching ?? ""} watching`
          : (content.startsAt ?? "")
        : [content.category, content.time].filter(Boolean).join(" · ");
  const trailing =
    content.kind === "podcast"
      ? content.duration
      : content.kind === "video"
        ? content.duration
        : "";
  return (
    <Link
      href={href}
      transitionTypes={["nav-forward"]}
      className={cn(
        "group grid items-center gap-3.5 rounded-lg py-2 transition-colors hover:bg-foreground/5 sm:-mx-2 sm:px-2",
        square ? "grid-cols-[80px_1fr]" : "grid-cols-[112px_1fr]",
      )}
    >
      <Thumb
        src={content.image}
        sizes="112px"
        className={square ? "aspect-square rounded-md" : "rounded-md"}
      >
        {content.kind === "live" && content.status === "live" && (
          <span className="absolute top-1.5 left-1.5">
            <Badge kind="live" />
          </span>
        )}
        <span className="absolute inset-0 grid place-items-center bg-background/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Play className="size-5 fill-current" />
        </span>
      </Thumb>
      <div className="min-w-0">
        <div className="line-clamp-2 text-[13px] leading-snug font-semibold group-hover:underline group-hover:underline-offset-2">
          {content.title}
        </div>
        <div className="mt-1 flex items-center gap-2 text-[10px] text-muted-foreground">
          <span className="truncate">{subtitle}</span>
          {trailing && (
            <span className="inline-flex shrink-0 items-center gap-1">
              {content.kind === "podcast" && <Headphones className="size-2.5" />}
              {trailing}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
