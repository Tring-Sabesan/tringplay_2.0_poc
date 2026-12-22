import { ContentDetails, ProviderDetails } from "@tringplay/components/details";
import { JsonLd } from "@tringplay/components/seo";
import { CONTENT_KINDS, type ContentKind } from "@tringplay/constants";
import {
  breadcrumbLd,
  buildPageSeo,
  findContent,
  getContentCatalog,
  getDetailsView,
  getEpg,
  getRelatedContent,
  loadClientConfig,
} from "@tringplay/core";
import { notFound } from "next/navigation";

import { contentJsonLd, contentSeoInput, providerContent } from "@/lib/content-seo";
import { getProviderMedia } from "@/lib/provider-seo";
import { toMetadata } from "@/lib/seo";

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

/** Every video, live and podcast card in the client's JSON gets a prerendered page. */
export function generateStaticParams() {
  const params = getContentCatalog(loadClientConfig()).map((c) => ({ kind: c.kind, id: c.slug }));
  // Cache Components needs at least one result. With provider content (API mode) the catalog can be
  // empty: the sample id never matches a title and the page renders on demand.
  return params.length > 0 ? params : [{ kind: "video", id: "none" }];
}

/** A title the media provider lists but the client's JSON does not (API mode). Read on the server for the head and structured data. */
async function resolveProviderMedia(kind: string, id: string) {
  const media = loadClientConfig().providers.media;
  if (kind !== "video" || !media || media === "custom") return null;
  try {
    return await getProviderMedia(id);
  } catch (error) {
    console.error(`Details SEO: provider title "${id}" unavailable`, error);
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const config = loadClientConfig();
  const found = await resolveContent(params);
  if (found) return toMetadata(buildPageSeo(config, contentSeoInput(config, found.content)));
  const { kind, id } = await params;
  const media = await resolveProviderMedia(kind, id);
  if (!media)
    return toMetadata(buildPageSeo(config, { path: `/details/${kind}/${id}`, noindex: true }));
  return toMetadata(buildPageSeo(config, contentSeoInput(config, providerContent(id, media))));
}

/** Params come from `generateStaticParams`, so unknown kinds/ids are a real 404. */
export default async function DetailsPage({ params }: Readonly<{ params: Params }>) {
  const found = await resolveContent(params);
  const config = loadClientConfig();
  if (!found) {
    // A title the media provider listed (not in the JSON): the browser loads it from the provider.
    const { kind, id } = await params;
    const media = await resolveProviderMedia(kind, id);
    if (
      !media &&
      (kind !== "video" || !config.providers.media || config.providers.media === "custom")
    )
      notFound();
    const content = media ? providerContent(id, media) : undefined;
    return (
      <>
        {content && (
          <JsonLd
            data={[
              contentJsonLd(config, content),
              breadcrumbLd(config, [
                { name: config.client.brand.name, path: "/home" },
                { name: content.title, path: `/details/video/${id}` },
              ]),
            ]}
          />
        )}
        <ProviderDetails id={id} view={getDetailsView(config, "video")} />
      </>
    );
  }
  const view = getDetailsView(config, found.content.kind);
  return (
    <>
      <JsonLd
        data={[
          contentJsonLd(config, found.content),
          breadcrumbLd(config, [
            { name: config.client.brand.name, path: "/home" },
            {
              name: found.content.title,
              path: `/details/${found.content.kind}/${found.content.slug}`,
            },
          ]),
        ]}
      />
      <ContentDetails
        content={found.content}
        related={getRelatedContent(found.catalog, found.content)}
        view={view}
        epg={view.blocks.includes("epg") ? getEpg(config) : undefined}
      />
    </>
  );
}
