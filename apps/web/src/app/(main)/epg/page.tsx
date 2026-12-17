import { EpgGrid } from "@tringplay/components/epg";
import { getEpg, loadClientConfig } from "@tringplay/core";
import { notFound } from "next/navigation";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "TV Guide" };

export default function EpgPage() {
  const epg = getEpg(loadClientConfig());
  if (epg.channels.length === 0) notFound(); // This client has no TV guide.
  return <EpgGrid epg={epg} />;
}
