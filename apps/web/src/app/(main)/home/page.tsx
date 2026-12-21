import { SectionRenderer } from "@tringplay/components";
import { Hero } from "@tringplay/components/hero";
import { ProviderHero } from "@tringplay/components/hero/provider-hero";
import { ProviderHome } from "@tringplay/components/provider-home";
import { JsonLd } from "@tringplay/components/seo";
import {
  getContentCatalog,
  getVisibleSections,
  buildHomeSeo,
  loadClientConfig,
  organizationLd,
  resolveCollection,
  toContentSummaries,
  websiteLd,
} from "@tringplay/core";

import { loadFeature } from "@/lib/load-feature";
import { toMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return toMetadata(buildHomeSeo(loadClientConfig()));
}

export default async function HomePage() {
  const config = loadClientConfig();
  const { client } = config;
  const [continueWatching, recommendations] = await Promise.all([
    loadFeature("continueWatching"),
    loadFeature("recommendations"),
  ]);
  const summaries =
    continueWatching || recommendations ? toContentSummaries(getContentCatalog(config)) : [];
  // API mode: the provider's app config decides the lists, their order and their looks.
  const structuredData = <JsonLd data={[organizationLd(config), websiteLd(config)]} />;
  if (client.apiHome)
    return (
      <>
        {structuredData}
        <ProviderHome hero={client.hero} />
      </>
    );
  return (
    <>
      {structuredData}
      {client.visibility.hero &&
        (client.heroPlaylist ? (
          <ProviderHero
            hero={client.hero}
            contentId={client.heroPlaylist.contentId}
            limit={client.heroPlaylist.limit}
          />
        ) : (
          <Hero hero={client.hero} />
        ))}
      {continueWatching && <continueWatching.ContinueWatchingRail items={summaries} />}
      {getVisibleSections(config).map((section, i) => (
        <SectionRenderer
          key={i}
          section={section}
          previews={client.motionThumbnails}
          entries={
            section.type === "collection" || section.type === "top10"
              ? resolveCollection(config, section)
              : undefined
          }
        />
      ))}
      {recommendations && <recommendations.RecommendedRail items={summaries} />}
    </>
  );
}
