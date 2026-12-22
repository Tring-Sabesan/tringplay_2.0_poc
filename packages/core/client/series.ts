import { episodeSlug, slugify } from "@tringplay/helpers";

import type { ClientConfig } from "@tringplay/schemas";
import type { SeriesDetail } from "@tringplay/types";

/** Series from the client's JSON, normalized for the listing and hub pages. */
export function getSeriesList({ client }: ClientConfig): SeriesDetail[] {
  return client.series.items.map((s) => ({
    slug: slugify(s.title),
    title: s.title,
    image: s.image,
    imagePosition: s.imagePosition,
    description: s.description,
    category: s.category,
    year: s.year,
    seasons: s.seasons.map((season) => ({
      title: season.title,
      episodes: season.episodes.map((ep, i) => ({
        slug: episodeSlug(s.title, season.title, ep.title),
        number: i + 1,
        title: ep.title,
        duration: ep.duration,
        description: ep.description,
        image: ep.image ?? s.image,
      })),
    })),
  }));
}

export function findSeries(list: SeriesDetail[], slug: string): SeriesDetail | undefined {
  return list.find((s) => s.slug === slug);
}
