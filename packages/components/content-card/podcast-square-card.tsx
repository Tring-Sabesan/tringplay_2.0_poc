import { Headphones, Play } from "lucide-react";

import { LockBadge } from "@tringplay/components/common";

import { ContentCard } from "./content-card";

type PodcastSquareCardProps = {
  href?: string;
  image?: string;
  title: string;
  show: string;
  category: string;
  episode: string;
  duration: string;
  locked?: boolean;
};

/** 1:1 podcast cover: artwork on top, show / title / episode details below. */
export function PodcastSquareCard({
  href,
  image,
  title,
  show,
  category,
  episode,
  duration,
  locked,
}: Readonly<PodcastSquareCardProps>) {
  return (
    <ContentCard
      href={href}
      image={image}
      aspect="square"
      sizes="(min-width: 1024px) 16vw, 44vw"
      thumbClassName="ring-2 ring-transparent transition-shadow duration-300 ring-inset group-hover:ring-primary/70"
      title={title}
      eyebrow={
        <div className="mt-2.5 mb-0.5 text-[10px] font-extrabold tracking-wider text-primary uppercase">
          {show}
        </div>
      }
      meta={<div className="mt-1 text-[10px] text-muted-foreground">{episode}</div>}
      overlay={
        <>
          {locked && <LockBadge />}
          <span className="absolute top-2 left-2 rounded-sm bg-background/70 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider uppercase backdrop-blur-sm">
            {category}
          </span>
          <span className="absolute inset-0 grid place-items-center bg-background/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <span className="grid size-12 scale-90 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover:scale-100 motion-reduce:transition-none">
              <Play className="size-5 fill-current" />
            </span>
          </span>
          <span className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-sm bg-background/70 px-1.5 py-0.5 text-[10px] font-bold">
            <Headphones className="size-2.5" />
            {duration}
          </span>
        </>
      }
    />
  );
}
