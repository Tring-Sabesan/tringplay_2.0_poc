import type { ClientConfig } from "@tringplay/schemas";

import { absoluteUrl, isIndexable, isPrivatePath } from "./site";

/** Everything a page's `<head>` needs, framework-neutral (`apps/web/src/lib/seo.ts` turns it into Next `Metadata`). */
export type PageSeo = {
  title: string;
  description: string;
  /** Absolute. */
  canonical: string;
  /** Absolute. */
  image?: string;
  ogType:
    "website" | "video.movie" | "video.episode" | "video.tv_show" | "video.other" | "music.song";
  noindex: boolean;
  keywords: string[];
  siteName: string;
  language: string;
  locale: string;
  twitter: { site?: string; creator?: string; card: "summary" | "summary_large_image" };
  verification: { google?: string; bing?: string };
};

export type PageSeoInput = {
  /** Site path of the page, e.g. "/details/video/avengers". Becomes the canonical URL. */
  path: string;
  /** The page's own title (the site template is added). */
  title?: string;
  description?: string;
  /** Artwork path or https URL. */
  image?: string;
  ogType?: PageSeo["ogType"];
  noindex?: boolean;
  /** `title` is already complete (home page): do not add the template. */
  fullTitle?: boolean;
};

const MAX_DESCRIPTION = 160;

/** One line, at most 160 characters, cut at a word boundary. */
export function toDescription(text: string): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= MAX_DESCRIPTION) return clean;
  const cut = clean.slice(0, MAX_DESCRIPTION - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ") > 80 ? cut.lastIndexOf(" ") : cut.length)}…`;
}

/**
 * The one place that decides a page's title, description, canonical URL, image and indexing, from
 * the client's `seo` JSON, the brand and what the page passes in. Pages never build these by hand.
 */
export function buildPageSeo(config: ClientConfig, input: PageSeoInput): PageSeo {
  const { seo, brand } = config.client;
  const override = seo.pages[input.path];
  const template = seo.titleTemplate ?? `%s | ${brand.name}`;
  const own = override?.title ?? input.title;
  const title = !own
    ? `${brand.name}: ${brand.tagline}`
    : input.fullTitle
      ? own
      : template.replace("%s", own);
  const image = override?.image ?? input.image ?? seo.image;
  return {
    title,
    description: toDescription(
      override?.description ?? input.description ?? seo.description ?? brand.tagline,
    ),
    canonical: absoluteUrl(config, input.path),
    image: image ? absoluteUrl(config, image) : undefined,
    ogType: input.ogType ?? "website",
    noindex:
      !isIndexable(config) ||
      isPrivatePath(config, input.path) ||
      override?.noindex === true ||
      input.noindex === true,
    keywords: seo.keywords,
    siteName: brand.name,
    language: seo.language,
    locale: seo.locale,
    twitter: seo.twitter,
    verification: seo.verification,
  };
}

/** The home page: `seo.homeTitle`, else "<brand>: <tagline>". */
export function buildHomeSeo(config: ClientConfig): PageSeo {
  const { seo, brand } = config.client;
  return buildPageSeo(config, {
    path: "/home",
    title: seo.homeTitle ?? `${brand.name}: ${brand.tagline}`,
    fullTitle: true,
  });
}
