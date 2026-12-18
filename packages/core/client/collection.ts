import { detailsHref, seriesHref, slugify } from "@tringplay/helpers";

import type { ClientConfig, NavItem, SectionOf } from "@tringplay/schemas";
import type { CollectionEntry, ContentDetail } from "@tringplay/types";

import { findContent, getContentCatalog } from "./content";
import { findSeries, getSeriesList } from "./series";

/** Nav items that point at one top-level page (`/top-stories`), by slug. Only visible items count. */
export function findNavPage(config: ClientConfig, slug: string): NavItem | undefined {
  return config.navigation.items.find(
    (i) =>
      i.enabled && (!i.feature || config.features[i.feature] === true) && i.href === `/${slug}`,
  );
}

/** Catalog content a nav page lists, filtered by the item's `content` kind and/or category word. */
export function getNavCollection(catalog: ContentDetail[], item: NavItem): ContentDetail[] {
  const { kind, category } = item.content ?? {};
  const word = category?.toLowerCase();
  return catalog.filter(
    (c) => (!kind || c.kind === kind) && (!word || (c.category ?? "").toLowerCase().includes(word)),
  );
}

/**
 * Resolves a `collection` or `top10` section's references (type + title) into links. A reference that matches
 * nothing is skipped with a warning, so one typo never breaks the home page.
 */
export function resolveCollection(
  config: ClientConfig,
  section: SectionOf<"collection"> | SectionOf<"top10">,
): CollectionEntry[] {
  const catalog = getContentCatalog(config);
  const series = getSeriesList(config);
  const entries: CollectionEntry[] = [];
  for (const ref of section.items) {
    const slug = slugify(ref.title);
    if (ref.type === "series") {
      const s = findSeries(series, slug);
      if (!s) {
        console.warn(`Collection "${section.title}": no series titled "${ref.title}"`);
        continue;
      }
      const count = s.seasons.length;
      entries.push({
        type: "series",
        title: s.title,
        href: seriesHref(s.title),
        image: s.image,
        subtitle: `${count} ${count === 1 ? "season" : "seasons"}`,
        trend: "trend" in ref ? ref.trend : undefined,
      });
      continue;
    }
    const c = findContent(catalog, ref.type, slug);
    if (!c) {
      console.warn(`Collection "${section.title}": no ${ref.type} titled "${ref.title}"`);
      continue;
    }
    entries.push({
      type: c.kind,
      title: c.title,
      href: detailsHref(c.kind, c.slug),
      image: c.image,
      subtitle: c.category,
      preview: c.preview,
      trend: "trend" in ref ? ref.trend : undefined,
    });
  }
  return entries;
}
