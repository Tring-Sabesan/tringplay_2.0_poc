import { buildSitemap, loadClientConfig } from "@tringplay/core";

import { getProviderSitemapItems } from "@/lib/provider-seo";

import type { MetadataRoute } from "next";

/**
 * /sitemap.xml for this client's domain: public pages and one details page per title (from the
 * client's JSON and, in API mode, from the media provider). Private pages are never listed.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const config = loadClientConfig();
  let providerItems: Awaited<ReturnType<typeof getProviderSitemapItems>> = [];
  if (config.client.apiHome) {
    try {
      providerItems = await getProviderSitemapItems();
    } catch (error) {
      // A provider outage must not take the sitemap down: list the pages we know.
      console.error("Sitemap: provider titles unavailable", error);
    }
  }
  return buildSitemap(config, providerItems).map((e) => ({
    ...e,
    lastModified: e.lastModified,
  }));
}
