import { Play } from "lucide-react";

import { Badge, LockBadge, Meta } from "@tringplay/components/common";

import { ContentCard } from "./content-card";

type StoryCardProps = {
  href?: string;
  image?: string;
  badge?: "breaking" | "developing";
  category: string;
  time: string;
  title: string;
  duration?: string;
  locked?: boolean;
  preview?: string;
  /** Poster shape; `portrait` draws a vertical 2:3 card. */
  aspect?: "video" | "portrait";
};

export function StoryCard({
  href,
  image,
  badge,
  category,
  time,
  title,
  duration,
  locked,
  preview,
  aspect,
}: Readonly<StoryCardProps>) {
  return (
    <ContentCard
      href={href}
      image={image}
      preview={preview}
      aspect={aspect}
      title={title}
      eyebrow={<Meta category={category} time={time} badge={badge} />}
      overlay={
        <>
          {locked && <LockBadge />}
          {badge && (
            <span className="absolute top-2 left-2">
              <Badge kind={badge} />
            </span>
          )}
          {duration && (
            <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-sm bg-background/70 px-1.5 py-0.5 text-[10px] font-bold">
              <Play className="size-[9px] fill-current" />
              {duration}
            </span>
          )}
        </>
      }
    />
  );
}
