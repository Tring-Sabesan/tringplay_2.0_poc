"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@tringplay/constants";
import { createProvider } from "@tringplay/core";
import { detailsHref, watchHref } from "@tringplay/helpers";
import { NotImplementedError } from "@tringplay/utilities";

import { HeroSkeleton } from "@tringplay/components/common";
import { getQueryClient } from "@tringplay/components/player/query-client";
import type { HeroConfig } from "@tringplay/schemas";
import type { MediaPlaylist } from "@tringplay/types";

import { Hero } from "./hero";

async function fetchPlaylist(id: string): Promise<MediaPlaylist> {
  const provider = await createProvider("media");
  if (!provider) throw new NotImplementedError("No media provider is selected in providers.json");
  return provider.getPlaylist(id);
}

function Slides({
  hero,
  contentId,
  limit,
}: Readonly<{ hero: HeroConfig; contentId: string; limit: number }>) {
  const playlist = useQuery({
    queryKey: QUERY_KEYS.playlist(contentId),
    queryFn: () => fetchPlaylist(contentId),
  });
  if (playlist.isPending) return <HeroSkeleton />;
  if (playlist.isError) {
    console.error(`Hero playlist "${contentId}" failed`, playlist.error);
    return null;
  }
  // Series and hubs have nothing to play: prefer titles that do, else link to their details page.
  const items = playlist.data.items;
  const playable = items.filter((it) => it.playable !== false);
  const slides = (playable.length > 0 ? playable : items).slice(0, limit).map((it) => ({
    image: it.image?.startsWith("https://") ? it.image : undefined,
    live: false,
    channel: "",
    title: it.title,
    category: it.category ?? "",
    time: "",
    summary: it.description ?? "",
    primary: it.playable === false ? "View details" : "Watch now",
    href: it.playable === false ? detailsHref("video", it.id) : watchHref("video", it.id),
    secondary: "",
  }));
  if (slides.length === 0) return null;
  return <Hero hero={{ ...hero, slides }} />;
}

/**
 * The home hero filled from the media provider's playlist (API mode). `hero` supplies the look
 * (layout, transition, ...); only the slides come from the provider.
 */
export function ProviderHero(
  props: Readonly<{ hero: HeroConfig; contentId: string; limit: number }>,
) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Slides {...props} />
    </QueryClientProvider>
  );
}
