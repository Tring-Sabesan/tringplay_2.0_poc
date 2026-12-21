"use client";

import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@tringplay/constants";
import { createProvider } from "@tringplay/core";
import { NotImplementedError } from "@tringplay/utilities";

import { HeroSkeleton, RailSkeleton } from "@tringplay/components/common";
import { ProviderRail } from "@tringplay/components/content-card";
import { ProviderHero } from "@tringplay/components/hero/provider-hero";
import { getQueryClient } from "@tringplay/components/player/query-client";
import type { HeroConfig } from "@tringplay/schemas";
import type { AppConfig } from "@tringplay/types";

async function fetchAppConfig(): Promise<AppConfig> {
  const provider = await createProvider("media");
  if (!provider) throw new NotImplementedError("No media provider is selected in providers.json");
  return provider.getAppConfig();
}

function Home({ hero }: Readonly<{ hero: HeroConfig }>) {
  const app = useQuery({ queryKey: QUERY_KEYS.appConfig, queryFn: fetchAppConfig });
  if (app.isPending) {
    return (
      <>
        <HeroSkeleton />
        <RailSkeleton label="" />
        <RailSkeleton label="" />
      </>
    );
  }
  if (app.isError) {
    console.error("App config failed", app.error);
    return (
      <p role="alert" className="p-10 text-center text-sm font-semibold">
        We could not load the home page. Please try again.
      </p>
    );
  }
  // Continue watching and favourites are this device's own lists (features), not provider rails.
  const lists = app.data.sections.filter((s) => s.kind === "playlist");
  const featured = lists.find((s) => s.featured);
  return (
    <>
      {featured && <ProviderHero hero={hero} contentId={featured.contentId} limit={5} />}
      {lists
        .filter((s) => s !== featured)
        .map((s) => (
          <ProviderRail
            key={s.contentId}
            contentId={s.contentId}
            title={s.title}
            // The look is the provider's custom parameter `variant` (read from the playlist itself).
            variant={s.custom.variant}
          />
        ))}
    </>
  );
}

/**
 * The whole home page from the media provider's app config (API mode): which lists, in which order
 * and with which look (custom parameter `variant`) is the provider's decision, nothing is listed in JSON.
 */
export function ProviderHome({ hero }: Readonly<{ hero: HeroConfig }>) {
  return (
    <QueryClientProvider client={getQueryClient()}>
      <Home hero={hero} />
    </QueryClientProvider>
  );
}
