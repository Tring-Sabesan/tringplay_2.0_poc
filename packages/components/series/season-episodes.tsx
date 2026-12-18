"use client";

import { detailsHref } from "@tringplay/helpers";
import { cn } from "@tringplay/utilities";
import { Play } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { Thumb } from "@tringplay/components/common";
import type { SeriesSeason } from "@tringplay/types";

/** Season picker plus the episode list of the chosen season. Each episode links to its details page. */
export function SeasonEpisodes({ seasons }: Readonly<{ seasons: SeriesSeason[] }>) {
  const [index, setIndex] = useState(0);
  const season = seasons[index] ?? seasons[0];
  if (!season) return null;
  return (
    <div>
      {seasons.length > 1 && (
        <div role="tablist" aria-label="Seasons" className="mb-4 flex flex-wrap gap-2">
          {seasons.map((s, i) => (
            <button
              key={s.title}
              type="button"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "tp-btn cursor-pointer rounded-full border px-4 py-1.5 text-[13px] font-semibold transition-colors",
                i === index
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground",
              )}
            >
              {s.title}
            </button>
          ))}
        </div>
      )}
      <ol className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {season.episodes.map((ep) => (
          <li key={ep.slug}>
            <Link
              href={detailsHref("video", ep.slug)}
              transitionTypes={["nav-forward"]}
              className="group grid h-full grid-cols-[96px_1fr] items-center gap-2.5 rounded-md border border-border bg-card p-1.5 transition-colors hover:bg-foreground/5"
            >
              <Thumb src={ep.image} sizes="96px" className="rounded-sm">
                <span className="absolute inset-0 grid place-items-center bg-background/35 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Play className="size-5 fill-current" />
                </span>
              </Thumb>
              <div className="min-w-0 pr-1">
                <div className="text-[10px] font-bold text-muted-foreground">
                  Episode {ep.number} · {ep.duration}
                </div>
                <div className="line-clamp-1 text-[13px] font-semibold group-hover:underline group-hover:underline-offset-2">
                  {ep.title}
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
