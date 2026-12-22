import { getNavItems } from "@tringplay/core/client";
import { getContentCatalog } from "@tringplay/core/client/content";
import { getEpg } from "@tringplay/core/client/epg";
import { getSeriesList } from "@tringplay/core/client/series";
import type { ClientConfig } from "@tringplay/schemas";

import { absoluteUrl, getSiteUrl, isIndexable, isPrivatePath } from "./site";

export type SitemapEntry = {
  url: string;
  lastModified?: string;
  changeFrequency: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority: number;
};

/** Titles the media provider lists (API mode): its own id and, when known, the publish date. */
export type SitemapProviderItem = { id: string; publishedAt?: string };

/** Pages that exist as real routes; a nav item pointing at one of them is not listed twice. */
const OWN_ROUTES = new Set(["/home", "/series", "/epg"]);

/**
 * Every public, indexable URL of the client: home, nav pages, series hubs, the TV guide, legal pages
 * and a details page per title (from the JSON catalog and, in API mode, the provider's lists).
 * Private pages never appear. An empty list for a client that is not indexable.
 */
export function buildSitemap(
  config: ClientConfig,
  providerItems: readonly SitemapProviderItem[] = [],
): SitemapEntry[] {
  if (!isIndexable(config)) return [];
  const entries = new Map<string, SitemapEntry>();
  const add = (
    path: string,
    changeFrequency: SitemapEntry["changeFrequency"],
    priority: number,
    lastModified?: string,
  ) => {
    if (isPrivatePath(config, path) || config.client.seo.pages[path]?.noindex) return;
    const url = absoluteUrl(config, path);
    if (!entries.has(url)) entries.set(url, { url, changeFrequency, priority, lastModified });
  };

  add("/home", "daily", 1);
  // API mode: the pages below come from the client's JSON, which the provider's home page replaces.
  if (!config.client.apiHome) {
    for (const item of getNavItems(config)) {
      if (
        item.href.startsWith("/") &&
        !OWN_ROUTES.has(item.href) &&
        !item.href.startsWith("/watch") &&
        !item.href.startsWith("/shorts")
      )
        add(item.href, "daily", 0.8);
    }
    const series = getSeriesList(config);
    if (series.length > 0) add("/series", "weekly", 0.8);
    for (const s of series) add(`/series/${s.slug}`, "weekly", 0.7);
    if (getEpg(config).channels.length > 0) add("/epg", "hourly", 0.6);
    for (const c of getContentCatalog(config)) {
      add(`/details/${c.kind}/${c.slug}`, c.kind === "live" ? "daily" : "monthly", 0.6);
    }
  }
  for (const p of providerItems) add(`/details/video/${p.id}`, "monthly", 0.6, p.publishedAt);
  add("/terms", "yearly", 0.2);
  add("/privacy", "yearly", 0.2);
  return [...entries.values()];
}

export type RobotsRules = {
  rules: { userAgent: string; allow?: string[]; disallow: string[] }[];
  sitemap?: string;
  host: string;
};

/** robots.txt: private paths disallowed; everything disallowed when the site is not indexable. */
export function buildRobots(config: ClientConfig, privatePaths: readonly string[]): RobotsRules {
  const host = getSiteUrl(config);
  if (!isIndexable(config)) return { rules: [{ userAgent: "*", disallow: ["/"] }], host };
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: [...privatePaths, ...config.client.seo.noindex].map((p) => p),
      },
    ],
    sitemap: `${host}/sitemap.xml`,
    host,
  };
}
