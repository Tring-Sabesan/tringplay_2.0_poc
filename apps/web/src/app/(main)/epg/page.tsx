import { EpgGrid } from "@tringplay/components/epg";
import { JsonLd } from "@tringplay/components/seo";
import { collectionLd, getEpg, loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import { pageMetadata } from "@/lib/seo";

import type { Metadata } from "next";

export function generateMetadata(): Metadata {
  const { epg } = loadClientConfig().client;
  return pageMetadata({ path: "/epg", title: epg.title, description: epg.subtitle });
}

export default function EpgPage() {
  const epg = getEpg(loadClientConfig());
  if (epg.channels.length === 0) notFound(); // This client has no TV guide.
  const config = loadClientConfig();
  return (
    <>
      <JsonLd
        data={collectionLd(
          config,
          { name: epg.title, path: "/epg", description: epg.subtitle },
          epg.channels.map((c) => ({ name: c.name, path: "/epg" })),
        )}
      />
      <EpgGrid epg={epg} />
    </>
  );
}
