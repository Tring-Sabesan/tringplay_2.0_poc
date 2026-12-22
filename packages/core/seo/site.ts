import { PRIVATE_PATHS } from "@tringplay/constants";

import type { ClientConfig } from "@tringplay/schemas";

/** `NEXT_PUBLIC_APP_ENV`: only `production` is indexed, unless the client's `seo.indexNonProduction` is set. */
export function isIndexable({ client }: ClientConfig): boolean {
  return process.env.NEXT_PUBLIC_APP_ENV === "production" || client.seo.indexNonProduction;
}

/** The client's canonical origin: `seo.siteUrl`, else `NEXT_PUBLIC_SITE_URL`. No trailing slash. */
export function getSiteUrl({ client }: ClientConfig): string {
  const url = client.seo.siteUrl ?? process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return url.replace(/\/+$/, "");
}

/** `/watch` matches `/watch` and `/watch/video/x`, never `/watchlist`. */
const covers = (base: string, path: string) => path === base || path.startsWith(`${base}/`);

export function isPrivatePath(config: ClientConfig, path: string): boolean {
  return [...PRIVATE_PATHS, ...config.client.seo.noindex].some((p) => covers(p, path));
}

/** Absolute URL for a site path or an artwork URL (https URLs pass through). */
export function absoluteUrl(config: ClientConfig, pathOrUrl: string): string {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return `${getSiteUrl(config)}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}
