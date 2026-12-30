// Run: pnpm exec tsx tests/seo.ts
import assert from "node:assert/strict";
import fs from "node:fs";

import { PRIVATE_PATHS } from "@tringplay/constants";
import {
  buildPageSeo,
  buildRobots,
  buildSitemap,
  contentLd,
  isPrivatePath,
  toDescription,
  toIsoDuration,
} from "@tringplay/core/seo";
import { clientConfigSchema } from "@tringplay/schemas";

const readJson = (file: string): unknown =>
  JSON.parse(fs.readFileSync(`config/app-config/${file}.json`, "utf8"));
const base = clientConfigSchema.parse(
  Object.fromEntries(
    ["content", "template", "features", "providers", "theme", "navigation"].map((n) => [
      n,
      readJson(n),
    ]),
  ),
);
/** The same client, with the SEO JSON a deployment would carry. */
const withSeo = (seo: Record<string, unknown>) => ({
  ...base,
  client: { ...base.client, seo: { ...base.client.seo, ...seo } },
});
process.env.NEXT_PUBLIC_APP_ENV = "production";
const site = withSeo({
  siteUrl: "https://a.example/",
  pages: { "/series": { title: "All series" } },
});

// helpers
assert.equal(toIsoDuration("2h 22m"), "PT2H22M");
assert.equal(toIsoDuration("42 min"), "PT42M");
assert.equal(toIsoDuration("soon"), undefined);
assert.equal(toDescription("a  b\n c"), "a b c");
assert.ok(toDescription("word ".repeat(80)).length <= 160);

// private pages
assert.ok(isPrivatePath(site, "/login"));
assert.ok(isPrivatePath(site, "/watch/video/x"));
assert.ok(!isPrivatePath(site, "/watchlist"));
assert.ok(!isPrivatePath(site, "/home"));

// page metadata: title template, absolute canonical (trailing slash on the origin is ignored), indexing
const page = buildPageSeo(site, { path: "/details/video/x", title: "X", image: "/a.jpg" });
assert.equal(page.title, `X | ${site.client.brand.name}`);
assert.equal(page.canonical, "https://a.example/details/video/x");
assert.equal(page.image, "https://a.example/a.jpg");
assert.equal(page.noindex, false);
assert.equal(buildPageSeo(site, { path: "/login", title: "Sign in" }).noindex, true);
assert.equal(
  buildPageSeo(site, { path: "/series", title: "Series" }).title.startsWith("All series"),
  true,
); // JSON override wins
assert.equal(
  buildPageSeo(withSeo({ siteUrl: "https://a.example", noindex: ["/series"] }), { path: "/series" })
    .noindex,
  true,
);

// sitemap: public pages only
const urls = buildSitemap(site).map((e) => e.url);
assert.ok(urls.includes("https://a.example/home"));
assert.ok(urls.some((u) => u.includes("/details/video/")));
for (const p of PRIVATE_PATHS) assert.ok(!urls.some((u) => u.includes(`https://a.example${p}`)), p);
assert.deepEqual(
  buildSitemap({ ...site, client: { ...site.client, apiHome: true } }, [{ id: "AbC" }]).map(
    (e) => e.url,
  ),
  [
    "https://a.example/home",
    "https://a.example/details/video/AbC",
    "https://a.example/terms",
    "https://a.example/privacy",
  ],
);

// robots: private paths disallowed, sitemap listed
const robots = buildRobots(site, PRIVATE_PATHS);
assert.equal(robots.sitemap, "https://a.example/sitemap.xml");
assert.ok(robots.rules[0]?.disallow.includes("/login"));

// staging is closed to crawlers and out of the sitemap
process.env.NEXT_PUBLIC_APP_ENV = "staging";
assert.deepEqual(buildRobots(site, PRIVATE_PATHS).rules, [{ userAgent: "*", disallow: ["/"] }]);
assert.equal(buildSitemap(site).length, 0);
assert.equal(buildPageSeo(site, { path: "/home" }).noindex, true);
assert.equal(
  buildPageSeo(withSeo({ siteUrl: "https://a.example", indexNonProduction: true }), {
    path: "/home",
  }).noindex,
  false,
);

// structured data
const movie = contentLd(site, { kind: "video", slug: "x", title: "X", duration: "2h 5m" });
assert.equal(movie["@type"], "Movie");
assert.equal(movie.duration, "PT2H5M");
assert.equal(
  contentLd(site, { kind: "podcast", slug: "p", title: "P" })["@type"],
  "PodcastEpisode",
);
console.warn("seo: ok");
