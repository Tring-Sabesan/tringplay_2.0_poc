"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { PLACEHOLDER_IMAGE, QUERY_KEYS } from "@tringplay/constants";
import { createProvider } from "@tringplay/core";
import { useSettingsStore } from "@tringplay/hooks";
import { NotImplementedError } from "@tringplay/utilities";
import { RotateCw } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import type { ContentDetail, PlaybackSource } from "@tringplay/types";

import { getQueryClient } from "./query-client";

async function fetchPlayback(content: ContentDetail): Promise<PlaybackSource> {
  const provider = await createProvider("media");
  if (!provider) throw new NotImplementedError("No media provider is selected in providers.json");
  return provider.getPlayback({ kind: content.kind, id: content.slug });
}

function Frame({ children }: Readonly<{ children: React.ReactNode }>) {
  return <div className="relative size-full overflow-hidden bg-black">{children}</div>;
}

function Stage({
  content,
  autoplay,
  nextHref,
}: Readonly<{
  content: ContentDetail;
  autoplay: boolean;
  nextHref?: string;
}>) {
  const router = useRouter();
  const playback = useQuery({
    queryKey: QUERY_KEYS.playback(content.kind, content.slug),
    queryFn: () => fetchPlayback(content),
  });

  if (playback.isPending) {
    return (
      <Frame>
        <div
          role="status"
          aria-label="Loading player"
          className="size-full animate-pulse bg-secondary"
        />
      </Frame>
    );
  }

  if (playback.isError) {
    console.error("Playback failed", playback.error);
    const unavailable = playback.error.name === "NotImplementedError";
    return (
      <Frame>
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          <div>
            <p role="alert" className="text-sm font-semibold">
              {unavailable
                ? "Playback is not available yet."
                : "We could not start playback. Please try again."}
            </p>
            {!unavailable && (
              <button
                type="button"
                onClick={() => void playback.refetch()}
                className="tp-btn mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-white/25 px-4 text-[13px] font-semibold hover:bg-white/10"
              >
                <RotateCw className="size-3.5" />
                Try again
              </button>
            )}
          </div>
        </div>
      </Frame>
    );
  }

  const source = playback.data;
  // "Autoplay next" is a viewer setting (Settings page); read it when playback ends.
  const onEnded = () => {
    if (nextHref && useSettingsStore.getState().autoplayNext) router.push(nextHref);
  };

  if (source.type === "audio") {
    return (
      <div className="grid size-full place-items-center p-6">
        <div className="grid w-full max-w-md justify-items-center gap-6">
          <div className="relative aspect-square w-full max-w-72 overflow-hidden rounded-xl bg-white/5 shadow-2xl">
            <Image
              src={content.image ?? PLACEHOLDER_IMAGE}
              alt=""
              fill
              sizes="288px"
              className="object-cover"
            />
          </div>
          <audio
            controls
            autoPlay={autoplay}
            src={source.url}
            onEnded={onEnded}
            className="w-full"
            aria-label={`Play ${content.title}`}
          />
        </div>
      </div>
    );
  }

  return (
    <Frame>
      <video
        controls
        playsInline
        autoPlay={autoplay}
        poster={content.image ?? PLACEHOLDER_IMAGE}
        src={source.url}
        onEnded={onEnded}
        className="size-full bg-black object-contain"
        aria-label={`Play ${content.title}`}
      />
    </Frame>
  );
}

/**
 * The player; fills its parent. The media provider adapter returns the playback source in the browser, so signed
 * URLs are fresh; whether this viewer may watch is the provider's decision, not this component's.
 */
export function PlayerStage(
  props: Readonly<{
    content: ContentDetail;
    autoplay: boolean;
    nextHref?: string;
  }>,
) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Stage {...props} />
    </QueryClientProvider>
  );
}
