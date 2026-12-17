import { THEME_FONTS } from "@tringplay/constants";

import { buildGroups, themeName } from "./constants";
import { loadShowcaseClients } from "./load-clients";
import { ShowcaseApp } from "./showcase-app";

import type { ClientSummary, ThemeOption } from "./types";

/** Reads every sample client from disk and hands plain data to the interactive page. */
export function ShowcasePage() {
  const clients = loadShowcaseClients();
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
