import { episodeSlug, pickPreview, slugify } from "@tringplay/helpers";

import type { ContentKind } from "@tringplay/constants";
import type { ClientConfig } from "@tringplay/schemas";
import type { ContentDetail, ContentSummary } from "@tringplay/types";

import { getVisibleSections } from "./sections";

/**
 * Flattens every card in the client's sections into details-page content.
 * Items are keyed by `kind` + slug(title); the first occurrence of a title wins.
 */
export function getContentCatalog(config: ClientConfig): ContentDetail[] {
  const { client } = config;
  const sections = getVisibleSections(config);
  // A story's long text can come from a hero slide with the same title.
  const summaries = new Map<string, string>();
  for (const slide of client.hero.slides) summaries.set(slugify(slide.title), slide.summary);

  const catalog = new Map<string, ContentDetail>();
  const add = (content: ContentDetail) => {
    const key = `${content.kind}/${content.slug}`;
    if (catalog.has(key)) return;
    catalog.set(
      key,
      content.kind === "video"
        ? { ...content, preview: pickPreview(client.motionThumbnails, content.slug) }
        : content,
    );
  };

  for (const section of sections) {
    switch (section.type) {
      case "rail":
        for (const it of section.items) {
          const slug = slugify(it.title);
          add({
            kind: "video",
            slug,
            title: it.title,
            image: it.image,
            description: it.description ?? summaries.get(slug),
            category: it.category,
            time: it.time,
            badge: it.badge,
            duration: it.duration,
            locked: it.locked,
            price: it.price,
          });
        }
        break;
      case "channels":
        for (const c of section.items) {
          add({
            kind: "live",
            status: "live",
            slug: slugify(c.show),
            title: c.show,
            image: c.image,
            description: c.description,
            category: "Live",
            channelName: c.name,
            channelCode: c.code,
            slot: c.slot,
            watching: c.watching,
            progress: c.progress,
          });
        }
        break;
      case "schedule":
        for (const e of section.items) {
          add({
            kind: "live",
            status: "upcoming",
            slug: slugify(e.title),
            title: e.title,
            image: e.image,
            description: e.description,
            category: "Live event",
            startsAt: e.when,
            month: e.month,
            day: e.day,
          });
        }
        break;
      case "podcast-square":
        for (const p of section.items) {
          add({
            kind: "podcast",
            slug: slugify(p.title),
            title: p.title,
            image: p.image,
            description: p.description,
            category: p.category,
            show: p.show,
            episode: p.episode,
            duration: p.duration,
            locked: p.locked,
            price: p.price,
          });
        }
        break;
      default:
        break;
    }
  }
  // Every episode is a video, so it gets a details and a watch page like any other card.
  for (const series of client.series.items) {
    for (const season of series.seasons) {
      for (const ep of season.episodes) {
        add({
          kind: "video",
          slug: episodeSlug(series.title, season.title, ep.title),
          title: ep.title,
          image: ep.image ?? series.image,
          description: ep.description ?? series.description,
          category: series.title,
          time: season.title,
          duration: ep.duration,
        });
      }
    }
  }
  return [...catalog.values()];
}

export function findContent(
  catalog: ContentDetail[],
  kind: ContentKind,
  slug: string,
): ContentDetail | undefined {
  return catalog.find((c) => c.kind === kind && c.slug === slug);
}

/** Other content of the same kind, best matches (same show / category / live status) first. */
export function getRelatedContent(
  catalog: ContentDetail[],
  current: ContentDetail,
  limit = 8,
): ContentDetail[] {
  const score = (c: ContentDetail): number => {
    if (current.kind === "podcast" && c.kind === "podcast") {
      return (c.show === current.show ? 2 : 0) + (c.category === current.category ? 1 : 0);
    }
    if (current.kind === "live" && c.kind === "live") return c.status === "live" ? 1 : 0;
    return c.category === current.category ? 1 : 0;
  };
  return catalog
    .filter((c) => c.kind === current.kind && c.slug !== current.slug)
    .map((c, index) => ({ c, index, s: score(c) }))
    .sort((a, b) => b.s - a.s || a.index - b.index)
    .slice(0, limit)
    .map(({ c }) => c);
}

/** Slim, serializable view of the catalog for client components (rails, search, notifications). */
export function toContentSummaries(
  catalog: ContentDetail[],
  options: { text?: boolean } = {},
): ContentSummary[] {
  return catalog.map((c) => {
    const subtitle =
      c.kind === "podcast"
        ? `${c.show} · ${c.episode}`
        : c.kind === "live"
          ? (c.channelName ?? c.startsAt)
          : c.category;
    return {
      kind: c.kind,
      slug: c.slug,
      title: c.title,
      image: c.image,
      category: c.category,
      subtitle,
      live: c.kind === "live" ? c.status : undefined,
      locked: c.locked,
      preview: c.preview,
      startsAt: c.kind === "live" ? c.startsAt : undefined,
      text: options.text
        ? [c.title, c.category, subtitle, c.description].filter(Boolean).join(" ").toLowerCase()
        : undefined,
    };
  });
}
