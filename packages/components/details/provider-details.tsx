"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@tringplay/constants";
import { createProvider } from "@tringplay/core";
import { NotImplementedError } from "@tringplay/utilities";

import { DetailsSkeleton } from "@tringplay/components/common";
import { getQueryClient } from "@tringplay/components/player/query-client";
import type { ContentDetail, MediaItem } from "@tringplay/types";

import { CINEMATIC_HEIGHT, ContentDetails, type DetailsViewProps } from "./content-details";

async function fetchMedia(id: string): Promise<MediaItem> {
  const provider = await createProvider("media");
  if (!provider) throw new NotImplementedError("No media provider is selected in providers.json");
  return provider.getMedia(id);
}

function formatDuration(seconds?: number): string | undefined {
  if (!seconds) return undefined;
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.max(m, 1)}m`;
}

function Body({ id, view }: Readonly<{ id: string; view: DetailsViewProps }>) {
  const media = useQuery({ queryKey: QUERY_KEYS.media(id), queryFn: () => fetchMedia(id) });
  if (media.isPending)
    return <DetailsSkeleton className={CINEMATIC_HEIGHT[view.height ?? "default"]} />;
  if (media.isError) {
    console.error(`Media "${id}" failed`, media.error);
    return (
      <p role="alert" className="p-10 text-center text-sm font-semibold">
        We could not load this title. Please try again.
      </p>
    );
  }
  const m = media.data;
  const content: ContentDetail = {
    kind: "video",
    slug: id,
    title: m.title,
    image: m.image,
    description: m.description,
    category: m.category,
    duration: formatDuration(m.durationSeconds),
    fromProvider: true,
  };
  return <ContentDetails content={content} related={[]} view={view} />;
}

/**
 * Details page for a title the media provider listed (not in the client's JSON). The browser asks the
 * provider for the title; related titles are not available for these yet.
 */
export function ProviderDetails(props: Readonly<{ id: string; view: DetailsViewProps }>) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Body {...props} />
    </QueryClientProvider>
  );
}
