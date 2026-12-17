import { ContentPlayer } from "@tringplay/components/player";
import { CONTENT_KINDS, type ContentKind } from "@tringplay/constants";
import {
  findContent,
  getContentCatalog,
  getPlayerView,
  getRelatedContent,
  loadClientConfig,
} from "@tringplay/core";
import { notFound } from "next/navigation";

import { loadFeature } from "@/lib/load-feature";

import type { Metadata } from "next";

type Params = Promise<{ kind: string; id: string }>;

const isKind = (value: string): value is ContentKind =>
  (CONTENT_KINDS as readonly string[]).includes(value);

async function resolveContent(params: Params) {
  const { kind, id } = await params;
  if (!isKind(kind)) return null;
  const catalog = getContentCatalog(loadClientConfig());
  const content = findContent(catalog, kind, id);
  return content ? { content, catalog } : null;
}

/** Same set as the details pages: every card in the client's JSON has a watch page. */
export function generateStaticParams() {
  return getContentCatalog(loadClientConfig()).map((c) => ({ kind: c.kind, id: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const found = await resolveContent(params);
  if (!found) return {};
  return { title: `Watch ${found.content.title}`, description: found.content.description };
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
