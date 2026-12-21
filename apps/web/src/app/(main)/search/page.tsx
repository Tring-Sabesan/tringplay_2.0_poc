import { getContentCatalog, loadClientConfig, toContentSummaries } from "@tringplay/core";
import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  return pageMetadata({ path: "/search", title: "Search" });
}

export default async function SearchPage() {
  const search = await loadFeature("search");
  if (!search) notFound(); // This client did not enable search.
  const items = toContentSummaries(getContentCatalog(loadClientConfig()), { text: true });
  return <search.SearchResults items={items} />;
}
