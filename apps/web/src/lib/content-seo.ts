import {
  contentLd,
  findSeries,
  getSeriesList,
  type ContentLdInput,
  type JsonLdNode,
  type PageSeoInput,
} from "@tringplay/core";
import { detailsHref } from "@tringplay/helpers";

import type { ClientConfig } from "@tringplay/schemas";
import type { MediaItem, SeriesDetail } from "@tringplay/types";

/** A title from the media provider as the SEO functions take it. */
export function providerContent(id: string, media: MediaItem): ContentLdInput {
  const minutes = media.durationSeconds ? Math.round(media.durationSeconds / 60) : 0;
  return {
    kind: "video",
    slug: id,
    title: media.title,
    description: media.description,
    image: media.image,
    category: media.category,
    publishedAt: media.publishedAt,
    duration: minutes > 0 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : undefined,
  };
}

/** The series an episode belongs to: episode titles carry the series title as their category. */
function episodeSeries(config: ClientConfig, content: ContentLdInput): SeriesDetail | undefined {
  if (content.kind !== "video") return undefined;
  const list = getSeriesList(config);
  return list.find(
    (s) =>
      s.title === content.category &&
      s.seasons.some((season) => season.episodes.some((e) => e.slug === content.slug)),
  );
}

/** Page head input for a title (details or watch page): one rule for every client and source. */
export function contentSeoInput(config: ClientConfig, content: ContentLdInput): PageSeoInput {
  const episode = episodeSeries(config, content) !== undefined;
  return {
    path: detailsHref(content.kind, content.slug),
    title: content.title,
    description: content.description,
    image: content.image,
    ogType: episode
      ? "video.episode"
      : content.kind === "video" && config.client.seo.videoType === "Movie"
        ? "video.movie"
        : content.kind === "podcast"
          ? "music.song"
          : "video.other",
  };
}

/** Structured data for a title, as `TVEpisode`, `Movie`, `VideoObject` or `PodcastEpisode`. */
export function contentJsonLd(config: ClientConfig, content: ContentLdInput): JsonLdNode {
  const series = episodeSeries(config, content);
  return contentLd(config, content, series && findSeries([series], series.slug));
}
