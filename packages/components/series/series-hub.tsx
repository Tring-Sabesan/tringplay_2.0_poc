import { PLACEHOLDER_IMAGE } from "@tringplay/constants";
import { watchHref } from "@tringplay/helpers";
import { ChevronLeft, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { DETAIL_BUTTON } from "@tringplay/components/details";
import type { SeriesDetail } from "@tringplay/types";

import { SeasonEpisodes } from "./season-episodes";

/** Hub for one series: backdrop, summary, a play button for episode one, and seasons with episodes. */
export function SeriesHub({ series }: Readonly<{ series: SeriesDetail }>) {
  const first = series.seasons[0]?.episodes[0];
  const episodes = series.seasons.reduce((n, s) => n + s.episodes.length, 0);
  const facts = [
    series.category,
    series.year,
    `${series.seasons.length} ${series.seasons.length === 1 ? "season" : "seasons"}`,
    `${episodes} episodes`,
  ].filter(Boolean);
  return (
    <article>
      <header className="relative isolate overflow-hidden border-b border-border">
        <Image
          src={series.image ?? PLACEHOLDER_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover"
          style={{ objectPosition: series.imagePosition ?? "50% 15%" }}
        />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/80 to-background/40" />
        <div className="mx-auto grid max-w-[1440px] gap-4 px-[clamp(16px,3vw,44px)] pt-5 pb-10 sm:pt-16">
          <Link
            href="/series"
            transitionTypes={["nav-back"]}
            className="inline-flex w-fit items-center gap-1 text-[13px] font-semibold text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-3.5" />
            All series
          </Link>
          <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight sm:text-5xl">
            {series.title}
          </h1>
          <p className="text-[13px] font-semibold text-muted-foreground">{facts.join(" · ")}</p>
          {series.description && (
            <p className="max-w-[68ch] text-sm leading-relaxed text-foreground/85">
              {series.description}
            </p>
          )}
          {first && (
            <Link
              href={watchHref("video", first.slug)}
              transitionTypes={["nav-forward"]}
              className={`${DETAIL_BUTTON} w-fit bg-primary text-primary-foreground hover:bg-primary/85`}
            >
              <Play className="size-4 fill-current" />
              Play {series.seasons[0]?.title} · Episode 1
            </Link>
          )}
        </div>
      </header>
      <section className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-8">
        <h2 className="mb-4 text-[19px] font-extrabold tracking-tight">Episodes</h2>
        <SeasonEpisodes seasons={series.seasons} />
      </section>
    </article>
  );
}
