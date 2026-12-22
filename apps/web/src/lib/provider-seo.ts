import { createProvider, type SitemapProviderItem } from "@tringplay/core";
import { cacheLife } from "next/cache";

import type { MediaItem } from "@tringplay/types";

/**
 * Provider data for SEO, read through the client's media provider adapter while the page is
 * rendered, so titles that are not in the client's JSON still have metadata, structured data and
 * a sitemap entry in the first HTML response. Public catalog data only; whether a viewer may
 * watch stays the provider's decision. Cached for an hour (ISR-style), failures are not cached.
 */
export async function getProviderMedia(id: string): Promise<MediaItem | null> {
  "use cache";
  cacheLife("hours");
  const provider = await createProvider("media");
  return provider ? provider.getMedia(id) : null;
}

const MAX_SITEMAP_TITLES = 5000;

/** Every playable title on the provider's home lists, for the sitemap. */
export async function getProviderSitemapItems(): Promise<SitemapProviderItem[]> {
  "use cache";
  cacheLife("hours");
  const provider = await createProvider("media");
  if (!provider) return [];
  const app = await provider.getAppConfig();
  const lists = await Promise.allSettled(
    app.sections.filter((s) => s.kind === "playlist").map((s) => provider.getPlaylist(s.contentId)),
  );
  const items = new Map<string, SitemapProviderItem>();
  for (const result of lists) {
    if (result.status !== "fulfilled") continue;
    for (const it of result.value.items) {
      if (it.playable === false || items.size >= MAX_SITEMAP_TITLES) continue;
      items.set(it.id, { id: it.id, publishedAt: it.publishedAt });
    }
  }
  return [...items.values()];
}
