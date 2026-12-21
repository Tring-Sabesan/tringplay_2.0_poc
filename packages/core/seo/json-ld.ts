import { seriesHref } from "@tringplay/helpers";

import type { ClientConfig } from "@tringplay/schemas";
import type { ContentDetail, SeriesDetail } from "@tringplay/types";

import { getSiteUrl, absoluteUrl } from "./site";

/** A schema.org node. Plain data: `JsonLd` (components) turns it into a `<script type="application/ld+json">`. */
export type JsonLdNode = Record<string, unknown>;

const CONTEXT = "https://schema.org";

/** "2h 22m", "42 min", "24m", "1 hr 5 min" -> "PT2H22M" (ISO 8601). `undefined` when it cannot be read. */
export function toIsoDuration(text?: string): string | undefined {
  if (!text) return undefined;
  const hours = /(\d+)\s*h/i.exec(text)?.[1];
  const minutes = /(\d+)\s*m/i.exec(text)?.[1];
  if (!hours && !minutes) return undefined;
  return `PT${hours ? `${hours}H` : ""}${minutes ? `${minutes}M` : ""}`;
}

const compact = (node: JsonLdNode): JsonLdNode =>
  Object.fromEntries(Object.entries(node).filter(([, v]) => v !== undefined && v !== ""));

export function organizationLd(config: ClientConfig): JsonLdNode {
  const { seo, brand } = config.client;
  const logo = seo.organization.logo ?? brand.logo;
  return compact({
    "@context": CONTEXT,
    "@type": "Organization",
    "@id": `${getSiteUrl(config)}/#organization`,
    name: seo.organization.name ?? brand.name,
    url: getSiteUrl(config),
    logo: logo ? absoluteUrl(config, logo) : undefined,
    sameAs: seo.organization.sameAs.length > 0 ? seo.organization.sameAs : undefined,
  });
}

/** The site, with a sitelinks search box when the client has the search feature. */
export function websiteLd(config: ClientConfig): JsonLdNode {
  const { seo, brand } = config.client;
  return compact({
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": `${getSiteUrl(config)}/#website`,
    name: brand.name,
    description: seo.description ?? brand.tagline,
    url: getSiteUrl(config),
    inLanguage: seo.language,
    publisher: { "@id": `${getSiteUrl(config)}/#organization` },
    potentialAction:
      config.features.search === true
        ? {
            "@type": "SearchAction",
            target: `${getSiteUrl(config)}/search?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          }
        : undefined,
  });
}

export function breadcrumbLd(
  config: ClientConfig,
  trail: readonly { name: string; path: string }[],
): JsonLdNode {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: absoluteUrl(config, t.path),
    })),
  };
}

/** A page that lists things (a nav page, the TV guide): `CollectionPage` + `ItemList`. */
export function collectionLd(
  config: ClientConfig,
  page: { name: string; path: string; description?: string },
  items: readonly { name: string; path: string; image?: string }[],
): JsonLdNode {
  return compact({
    "@context": CONTEXT,
    "@type": "CollectionPage",
    name: page.name,
    description: page.description,
    url: absoluteUrl(config, page.path),
    isPartOf: { "@id": `${getSiteUrl(config)}/#website` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.slice(0, 50).map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(config, it.path),
        name: it.name,
        image: it.image ? absoluteUrl(config, it.image) : undefined,
      })),
    },
  });
}

/** A series hub: `TVSeries` with its seasons and episodes. */
export function seriesLd(config: ClientConfig, series: SeriesDetail): JsonLdNode {
  const url = absoluteUrl(config, seriesHref(series.title));
  return compact({
    "@context": CONTEXT,
    "@type": "TVSeries",
    name: series.title,
    description: series.description,
    url,
    image: series.image ? absoluteUrl(config, series.image) : undefined,
    genre: series.category,
    datePublished: series.year,
    inLanguage: config.client.seo.language,
    numberOfSeasons: series.seasons.length,
    containsSeason: series.seasons.map((season, i) =>
      compact({
        "@type": "TVSeason",
        name: season.title,
        seasonNumber: i + 1,
        numberOfEpisodes: season.episodes.length,
        episode: season.episodes.map((ep) =>
          compact({
            "@type": "TVEpisode",
            name: ep.title,
            episodeNumber: ep.number,
            url: absoluteUrl(config, `/details/video/${ep.slug}`),
            timeRequired: toIsoDuration(ep.duration),
          }),
        ),
      }),
    ),
  });
}

/** What a details page knows about a title, from the client's JSON or from the media provider. */
export type ContentLdInput = Pick<
  ContentDetail,
  "kind" | "slug" | "title" | "description" | "image" | "category"
> & { duration?: string; publishedAt?: string; show?: string; seriesTitle?: string };

/**
 * A title's structured data. Episodes are `TVEpisode`, films `Movie` (when the client says
 * `seo.videoType: "Movie"`), other clips `VideoObject`, live channels a live `VideoObject` and
 * podcasts `PodcastEpisode`. Never says whether a viewer may watch: access is the provider's call.
 */
export function contentLd(
  config: ClientConfig,
  content: ContentLdInput,
  episodeOf?: SeriesDetail,
): JsonLdNode {
  const url = absoluteUrl(config, `/details/${content.kind}/${content.slug}`);
  const base = {
    "@context": CONTEXT,
    name: content.title,
    description: content.description,
    url,
    image: content.image ? absoluteUrl(config, content.image) : undefined,
    inLanguage: config.client.seo.language,
    genre: content.category,
  };
  if (episodeOf) {
    return compact({
      ...base,
      "@type": "TVEpisode",
      timeRequired: toIsoDuration(content.duration),
      partOfSeries: {
        "@type": "TVSeries",
        name: episodeOf.title,
        url: absoluteUrl(config, seriesHref(episodeOf.title)),
      },
    });
  }
  if (content.kind === "podcast") {
    return compact({
      ...base,
      "@type": "PodcastEpisode",
      timeRequired: toIsoDuration(content.duration),
      partOfSeries: content.show ? { "@type": "PodcastSeries", name: content.show } : undefined,
    });
  }
  if (content.kind === "live") {
    return compact({
      ...base,
      "@type": "VideoObject",
      thumbnailUrl: base.image,
      uploadDate: content.publishedAt,
      publication: { "@type": "BroadcastEvent", isLiveBroadcast: true, name: content.title },
    });
  }
  if (config.client.seo.videoType === "Movie") {
    return compact({
      ...base,
      "@type": "Movie",
      duration: toIsoDuration(content.duration),
      datePublished: content.publishedAt,
    });
  }
  return compact({
    ...base,
    "@type": "VideoObject",
    thumbnailUrl: base.image,
    uploadDate: content.publishedAt,
    duration: toIsoDuration(content.duration),
  });
}
