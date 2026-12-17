import { ContentDetails } from "@tringplay/components/details";
import { CONTENT_KINDS, type ContentKind } from "@tringplay/constants";
import {
  findContent,
  getContentCatalog,
  getDetailsView,
  getEpg,
  getRelatedContent,
  loadClientConfig,
} from "@tringplay/core";
import { notFound } from "next/navigation";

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
  return getContentCatalog(loadClientConfig()).map((c) => ({ kind: c.kind, id: c.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const found = await resolveContent(params);
  if (!found) return {};
  return { title: found.content.title, description: found.content.description };
}

/** Params come from `generateStaticParams`, so unknown kinds/ids are a real 404. */
export default async function DetailsPage({ params }: Readonly<{ params: Params }>) {
  const found = await resolveContent(params);
  if (!found) notFound();
  const config = loadClientConfig();
  const view = getDetailsView(config, found.content.kind);
  return (
    <>
      <ContentDetails
        content={found.content}
        related={getRelatedContent(found.catalog, found.content)}
        view={view}
        epg={view.blocks.includes("epg") ? getEpg(config) : undefined}
      />
    </>
  );
}
