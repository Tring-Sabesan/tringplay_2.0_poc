import { getContentCatalog, loadClientConfig, toContentSummaries } from "@tringplay/core";
import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage() {
  const search = await loadFeature("search");
  if (!search) notFound(); // This client did not enable search.
  const items = toContentSummaries(getContentCatalog(loadClientConfig()), { text: true });
  return <search.SearchResults items={items} />;
}
