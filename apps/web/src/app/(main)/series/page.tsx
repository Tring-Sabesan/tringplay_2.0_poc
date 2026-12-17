import { SeriesGrid } from "@tringplay/components/series";
import { getSeriesList, loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Series" };

export default function SeriesPage() {
  const config = loadClientConfig();
  const items = getSeriesList(config);
  if (items.length === 0) notFound(); // This client has no series.
  const { title, subtitle } = config.client.series;
  return <SeriesGrid title={title} subtitle={subtitle} items={items} />;
}
