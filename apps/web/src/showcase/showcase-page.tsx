import { THEME_FONTS } from "@tringplay/constants";

import type { ClientConfig } from "@tringplay/schemas";

import { buildGroups, themeName } from "./constants";
import { ShowcaseApp } from "./showcase-app";

import type { ClientSummary, ThemeOption } from "./types";

/** Hands every sample client, as plain data, to the interactive page. */
export function ShowcasePage({ clients }: Readonly<{ clients: ClientConfig[] }>) {
  const names = new Map(clients.map((c) => [c.client.id, c.client.brand.name]));
  const clientName = (id: string) => names.get(id) ?? id;

  const themes: ThemeOption[] = clients.map(({ client, theme }) => ({
    id: client.id,
    label: themeName(client.id, client.brand.name),
    brand: client.brand.name,
    colors: theme.colors,
    fonts: theme.fonts,
    radius: theme.radius,
  }));

  const summaries: ClientSummary[] = clients.map(({ client, theme }) => ({
    id: client.id,
    name: client.brand.name,
    tagline: client.brand.tagline,
    themeLabel: themeName(client.id, client.brand.name),
    ui: client.ui,
    heroLayout: client.hero.layout,
    details: {
      video: client.details.video.layout,
      live: client.details.live.layout,
      podcast: client.details.podcast.layout,
    },
    colors: theme.colors,
    fonts: theme.fonts,
    radius: theme.radius,
  }));

  return (
    <ShowcaseApp
      groups={buildGroups(
        clients.map((c) => c.client.id),
        clientName,
      )}
      themes={themes}
      clients={summaries}
      fonts={THEME_FONTS}
    />
  );
}
