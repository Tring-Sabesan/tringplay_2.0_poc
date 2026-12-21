import { JsonLd } from "@tringplay/components/seo";
import { SeriesGrid } from "@tringplay/components/series";
import { collectionLd, getSeriesList, loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  const { series } = loadClientConfig().client;
  return pageMetadata({ path: "/series", title: series.title, description: series.subtitle });
}

export default function SeriesPage() {
  const config = loadClientConfig();
  const items = getSeriesList(config);
  if (items.length === 0) notFound(); // This client has no series.
  const { title, subtitle } = config.client.series;
  return (
    <>
      <JsonLd
        data={collectionLd(
          config,
          { name: title, path: "/series", description: subtitle },
          items.map((s) => ({ name: s.title, path: `/series/${s.slug}`, image: s.image })),
        )}
      />
      <SeriesGrid title={title} subtitle={subtitle} items={items} />
    </>
  );
}
