"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@tringplay/constants";
import { createProvider } from "@tringplay/core";
import { detailsHref } from "@tringplay/helpers";
import { NotImplementedError } from "@tringplay/utilities";

import { ScrollRail } from "@tringplay/components/carousel";
import { RailSkeleton } from "@tringplay/components/common";
import { getQueryClient } from "@tringplay/components/player/query-client";
import type { MediaPlaylist } from "@tringplay/types";

import { HeadlinesSection } from "./headlines-section";
import { StoryCard } from "./story-card";

async function fetchPlaylist(id: string): Promise<MediaPlaylist> {
  const provider = await createProvider("media");
  if (!provider) throw new NotImplementedError("No media provider is selected in providers.json");
  return provider.getPlaylist(id);
}

function formatDuration(seconds?: number): string | undefined {
  if (!seconds) return undefined;
  const m = Math.round(seconds / 60);
  return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${Math.max(m, 1)}m`;
}

/** "12 min ago", "3 hr ago", "2 days ago"; empty when the provider gave no date. */
function timeAgo(iso?: string): string {
  if (!iso) return "";
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 60) return `${Math.max(min, 1)} min ago`;
  if (min < 60 * 24) return `${Math.round(min / 60)} hr ago`;
  return `${Math.round(min / 1440)} days ago`;
}

function Rail({
  contentId,
  title,
  subtitle,
  variant,
}: Readonly<{
  contentId: string;
  title: string;
  subtitle?: string;
  variant?: string;
}>) {
  const playlist = useQuery({
    queryKey: QUERY_KEYS.playlist(contentId),
    queryFn: () => fetchPlaylist(contentId),
  });
  if (playlist.isPending) return <RailSkeleton label={title} portrait={variant === "portrait"} />;
  if (playlist.isError) {
    // One failing list must not break the page: say so in the console and draw nothing.
    console.error(`Playlist "${contentId}" failed`, playlist.error);
    return null;
  }
  if (playlist.data.items.length === 0) return null;
  // The look is the provider's custom parameter `variant`, on the playlist itself (else on its app-config entry).
  const look = playlist.data.custom.variant ?? variant;
  const portrait = look === "portrait";
  if (look === "headlines") {
    return (
      <HeadlinesSection
        section={{
          title: title || playlist.data.title,
          subtitle,
          items: playlist.data.items.map((it) => ({
            title: it.title,
            image: it.image,
            category: it.category ?? "",
            time: timeAgo(it.publishedAt),
            description: it.description,
            duration: formatDuration(it.durationSeconds),
            href: detailsHref("video", it.id),
          })),
        }}
      />
    );
  }
  return (
    <ScrollRail
      title={title || playlist.data.title}
      subtitle={subtitle}
      columns={
        portrait
          ? "auto-cols-[calc(42%+8px)] sm:auto-cols-[minmax(158px,calc((100%-36px)/7.2+8px))]"
          : "sm:auto-cols-[minmax(200px,calc((100%-24px)/5.2))]"
      }
    >
      {playlist.data.items.map((it, i) => (
        <StoryCard
          key={`${it.id}-${i}`}
          aspect={portrait ? "portrait" : undefined}
          href={detailsHref("video", it.id)}
          image={it.image}
          category={it.category ?? ""}
          time=""
          title={it.title}
          duration={formatDuration(it.durationSeconds)}
        />
      ))}
    </ScrollRail>
  );
}

/**
 * A home rail filled from the client's media provider (`getPlaylist`) in the browser. Cards link to
 * the watch page by the provider's own id. Whether a viewer may play is the provider's decision.
 */
export function ProviderRail(
  props: Readonly<{
    contentId: string;
    title: string;
    subtitle?: string;
    /** Fallback look when the playlist itself carries no `variant` parameter. */
    variant?: string;
  }>,
) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Rail {...props} />
    </QueryClientProvider>
  );
}
