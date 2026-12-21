import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";
import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  // Sample content for now, so the page stays out of search results.
  return pageMetadata({ path: "/shorts", title: "Shorts", noindex: true });
}

export default async function ShortsPage() {
  const shorts = await loadFeature("shorts");
  if (!shorts) notFound(); // This client did not enable shorts.
  return <shorts.ShortsFeed />;
}
