import { SectionRenderer } from "@tringplay/components";
import { Hero } from "@tringplay/components/hero";
import {
  getContentCatalog,
  getVisibleSections,
  loadClientConfig,
  resolveCollection,
  toContentSummaries,
} from "@tringplay/core";

import { loadFeature } from "@/lib/load-feature";

export default async function HomePage() {
  const config = loadClientConfig();
  const { client } = config;
  const [continueWatching, recommendations] = await Promise.all([
    loadFeature("continueWatching"),
    loadFeature("recommendations"),
  ]);
  const summaries =
    continueWatching || recommendations ? toContentSummaries(getContentCatalog(config)) : [];
  return (
    <>
      {client.visibility.hero && <Hero hero={client.hero} />}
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
