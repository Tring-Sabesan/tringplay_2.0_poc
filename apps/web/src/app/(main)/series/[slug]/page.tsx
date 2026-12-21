import { JsonLd } from "@tringplay/components/seo";
import { SeriesHub } from "@tringplay/components/series";
import {
  breadcrumbLd,
  findSeries,
  getSeriesList,
  loadClientConfig,
  seriesLd,
} from "@tringplay/core";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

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
  return series
    ? pageMetadata({
        path: `/series/${series.slug}`,
        title: series.title,
        description: series.description,
        image: series.image,
        ogType: "video.tv_show",
      })
    : {};
}

export default async function SeriesHubPage({ params }: Readonly<{ params: Params }>) {
  const series = await resolveSeries(params);
  if (!series) notFound();
  const config = loadClientConfig();
  return (
    <>
      <JsonLd
        data={[
          seriesLd(config, series),
          breadcrumbLd(config, [
            { name: config.client.brand.name, path: "/home" },
            { name: config.client.series.title, path: "/series" },
            { name: series.title, path: `/series/${series.slug}` },
          ]),
        ]}
      />
      <SeriesHub series={series} />
    </>
  );
}
