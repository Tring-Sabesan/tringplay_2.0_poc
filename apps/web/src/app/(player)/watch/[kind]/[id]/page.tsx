import { ContentPlayer } from "@tringplay/components/player";
import { CONTENT_KINDS, type ContentKind } from "@tringplay/constants";
import {
  findContent,
  getContentCatalog,
  getPlayerView,
  getRelatedContent,
  loadClientConfig,
} from "@tringplay/core";
import { detailsHref } from "@tringplay/helpers";
import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";
import { pageMetadata } from "@/lib/seo";
import type { ContentDetail } from "@tringplay/types";

import type { Metadata } from "next";

type Params = Promise<{ kind: string; id: string }>;

const isKind = (value: string): value is ContentKind =>
  (CONTENT_KINDS as readonly string[]).includes(value);

async function resolveContent(params: Params) {
  const { kind, id } = await params;
  if (!isKind(kind)) return null;
  const config = loadClientConfig();
  const catalog = getContentCatalog(config);
  const content = findContent(catalog, kind, id);
  if (content) return { content, catalog };
  // A title the media provider listed on the home page (`provider-playlist`): not in the JSON, so the
  // id goes straight to the provider, which decides whether it can be played.
  const media = config.providers.media;
  if ((kind === "video" || kind === "live") && media && media !== "custom") {
    const base = { slug: id, title: "Now playing", fromProvider: true };
    const fromProvider: ContentDetail =
      kind === "live" ? { ...base, kind, status: "live" } : { ...base, kind };
    return { content: fromProvider, catalog };
  }
  return null;
}

/** Same set as the details pages: every card in the client's JSON has a watch page. */
export function generateStaticParams() {
  const params = getContentCatalog(loadClientConfig()).map((c) => ({ kind: c.kind, id: c.slug }));
  // Cache Components needs at least one result. With provider content (API mode) the catalog can be
  // empty: the sample id never matches a title and the page renders on demand.
  return params.length > 0 ? params : [{ kind: "video", id: "none" }];
}

/** The player page is never indexed (the details page is the one to find); its canonical is the details page. */
export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { kind, id } = await params;
  const found = await resolveContent(params);
  const metadata = pageMetadata({
    path: `/watch/${kind}/${id}`,
    title: found ? `Watch ${found.content.title}` : "Watch",
    description: found?.content.description,
  });
  return { ...metadata, alternates: { canonical: detailsHref(kind as ContentKind, id) } };
}

/**
 * The page is prerendered; playback is resolved in the browser by the client's media provider, so
 * nothing about who may watch is decided here.
 */
export default async function WatchPage({ params }: Readonly<{ params: Params }>) {
  const found = await resolveContent(params);
  if (!found) notFound();
  const config = loadClientConfig();
  const [continueWatching, subscriptions, purchases] = await Promise.all([
    loadFeature("continueWatching"),
    loadFeature("subscriptions"),
    loadFeature("purchases"),
  ]);
  const { content } = found;
  return (
    <>
      {continueWatching && (
        <continueWatching.ProgressTracker kind={found.content.kind} slug={found.content.slug} />
      )}
      {subscriptions && (
        <subscriptions.AccessGate
          kind={content.kind}
          slug={content.slug}
          title={content.title}
          locked={content.locked}
          buySlot={
            purchases && content.price ? (
              <purchases.BuyTitle
                kind={content.kind}
                slug={content.slug}
                title={content.title}
                price={content.price}
              />
            ) : undefined
          }
        />
      )}
      <ContentPlayer
        content={found.content}
        related={getRelatedContent(found.catalog, found.content)}
        view={getPlayerView(config)}
      />
    </>
  );
}
