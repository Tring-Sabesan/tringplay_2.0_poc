import type { ContentKind } from "@tringplay/constants";

/** URL-safe, stable id derived from a title (content has no separate id in client JSON). */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function detailsHref(kind: ContentKind, slug: string): string {
  return `/details/${kind}/${slug}`;
}

export function contentHref(kind: ContentKind, title: string): string {
  return detailsHref(kind, slugify(title));
}

export function watchHref(kind: ContentKind, slug: string): string {
  return `/watch/${kind}/${slug}`;
}

/** Episodes are playable videos; the slug includes series and season so equal episode titles never collide. */
export function episodeSlug(series: string, season: string, episode: string): string {
  return slugify(`${series} ${season} ${episode}`);
}

export function seriesHref(title: string): string {
  return `/series/${slugify(title)}`;
}

/**
 * One of the client's motion-thumbnail clips for a title, or `undefined` when it has none. The pick
 * depends only on the slug, so a title keeps its clip on every page and render.
 */
export function pickPreview(pool: readonly string[], slug: string): string | undefined {
  if (pool.length === 0) return undefined;
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[hash % pool.length];
}
