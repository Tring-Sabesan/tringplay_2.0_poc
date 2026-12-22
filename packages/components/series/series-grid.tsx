import { PLACEHOLDER_IMAGE } from "@tringplay/constants";
import { seriesHref, watchHref } from "@tringplay/helpers";
import { ChevronRight, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ContentCard } from "@tringplay/components/content-card";
import type { SeriesDetail } from "@tringplay/types";

const first = (s: SeriesDetail) => s.seasons[0]?.episodes[0]?.slug;

/** The /series listing: one card per series, linking to its hub. */
export function SeriesGrid({
  title,
  subtitle,
  items,
}: Readonly<{
  title: string;
  subtitle?: string;
  items: SeriesDetail[];
}>) {
  return (
    <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
      <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {items.map((s) => {
          const episodes = s.seasons.reduce((n, season) => n + season.episodes.length, 0);
          return (
            <li key={s.slug} className="group relative">
              <ContentCard
                href={seriesHref(s.title)}
                image={s.image}
                sizes="(min-width: 1024px) 20vw, 50vw"
                title={s.title}
                eyebrow={
                  <div className="mt-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    {[s.category, s.year].filter(Boolean).join(" · ")}
                  </div>
                }
                meta={
                  <div className="text-xs text-muted-foreground">
                    {s.seasons.length} {s.seasons.length === 1 ? "season" : "seasons"} · {episodes}{" "}
                    episodes
                  </div>
                }
              />
              {/* Hover preview (pointer devices only): scales up over the card. */}
              <div className="invisible absolute top-1/2 left-1/2 z-30 w-[140%] min-w-[260px] -translate-x-1/2 -translate-y-1/2 scale-90 overflow-hidden rounded-xl border border-border bg-card opacity-0 shadow-2xl transition-[opacity,transform,visibility] duration-300 ease-out group-hover:visible group-hover:scale-100 group-hover:opacity-100 group-hover:delay-200 motion-reduce:transition-none max-md:hidden">
                <Link
                  href={seriesHref(s.title)}
                  transitionTypes={["nav-forward"]}
                  className="relative block aspect-video"
                  tabIndex={-1}
                >
                  <Image
                    src={s.image ?? PLACEHOLDER_IMAGE}
                    alt=""
                    fill
                    sizes="320px"
                    className="object-cover"
                  />
                  <span className="absolute inset-0 bg-linear-to-t from-card via-transparent to-transparent" />
                </Link>
                <div className="grid gap-2.5 p-3.5 pt-1">
                  <div className="flex items-center gap-2">
                    {first(s) && (
                      <Link
                        href={watchHref("video", first(s) as string)}
                        transitionTypes={["nav-forward"]}
                        className="tp-btn inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-foreground py-2.5 text-[13px] font-bold text-background transition-opacity hover:opacity-85"
                      >
                        <Play className="size-4 fill-current" />
                        Watch Now
                      </Link>
                    )}
                    <Link
                      href={seriesHref(s.title)}
                      transitionTypes={["nav-forward"]}
                      aria-label={`Open ${s.title}`}
                      className="tp-btn grid size-10 shrink-0 place-items-center rounded-full bg-foreground/15 transition-colors hover:bg-foreground/25"
                    >
                      <ChevronRight className="size-5" />
                    </Link>
                  </div>
                  <div className="text-sm font-bold">
                    {[s.year, s.category].filter(Boolean).join(" • ")}
                  </div>
                  <div className="text-xs text-foreground/80">
                    {s.seasons.length} {s.seasons.length === 1 ? "season" : "seasons"} • {episodes}{" "}
                    episodes
                  </div>
                  {s.description && (
                    <p className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                      {s.description}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
