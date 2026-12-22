import { buildPageSeo, loadClientConfig, type PageSeo, type PageSeoInput } from "@tringplay/core";

import type { Metadata } from "next";

/** `PageSeo` (framework-neutral, from core) -> Next.js `Metadata`. The only Next-specific part of SEO. */
export function toMetadata(seo: PageSeo): Metadata {
  const images = seo.image ? [{ url: seo.image }] : undefined;
  return {
    title: { absolute: seo.title },
    description: seo.description,
    keywords: seo.keywords.length > 0 ? seo.keywords : undefined,
    alternates: { canonical: seo.canonical },
    robots: seo.noindex
      ? { index: false, follow: false, googleBot: { index: false, follow: false } }
      : { index: true, follow: true },
    openGraph: {
      type: seo.ogType,
      title: seo.title,
      description: seo.description,
      url: seo.canonical,
      siteName: seo.siteName,
      locale: seo.locale,
      images,
    },
    twitter: {
      card: images ? seo.twitter.card : "summary",
      title: seo.title,
      description: seo.description,
      site: seo.twitter.site,
      creator: seo.twitter.creator,
      images: seo.image ? [seo.image] : undefined,
    },
  };
}

/**
 * Metadata for a page, decided by the client's `seo` JSON (see `buildPageSeo` in core). Private
 * pages (`PRIVATE_PATHS`) come out `noindex` automatically.
 */
export function pageMetadata(input: PageSeoInput): Metadata {
  return toMetadata(buildPageSeo(loadClientConfig(), input));
}
