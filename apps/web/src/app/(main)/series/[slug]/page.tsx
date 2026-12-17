import { SeriesHub } from "@tringplay/components/series";
import { findSeries, getSeriesList, loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

type Params = Promise<{ slug: string }>;

async function resolveSeries(params: Params) {
  const { slug } = await params;
  return findSeries(getSeriesList(loadClientConfig()), slug);
}

/**
 * Every series in the client's JSON gets a prerendered hub. Cache Components needs at least one
 * result, so a client without series gets a placeholder slug that matches nothing and 404s.
 */
export function generateStaticParams() {
  const params = getSeriesList(loadClientConfig()).map((s) => ({ slug: s.slug }));
  return params.length > 0 ? params : [{ slug: "none" }];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const series = await resolveSeries(params);
  return series ? { title: series.title, description: series.description } : {};
}

export default async function SeriesHubPage({ params }: Readonly<{ params: Params }>) {
  const series = await resolveSeries(params);
  if (!series) notFound();
  return <SeriesHub series={series} />;
}
