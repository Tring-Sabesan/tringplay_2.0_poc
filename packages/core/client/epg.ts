import { detailsHref, slugify } from "@tringplay/helpers";

import type { ClientConfig } from "@tringplay/schemas";
import type { Epg } from "@tringplay/types";

import { findContent, getContentCatalog } from "./content";

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** The client's TV guide, normalized: times as minutes, sorted, each program linked to its details page when the catalog has one. */
export function getEpg(config: ClientConfig): Epg {
  const { epg } = config.client;
  const catalog = getContentCatalog(config);
  return {
    title: epg.title,
    subtitle: epg.subtitle,
    channels: epg.channels.map((channel) => ({
      code: channel.code,
      name: channel.name,
      programs: channel.programs
        .map((p) => {
          const slug = slugify(p.title);
          const match = findContent(catalog, "live", slug) ?? findContent(catalog, "video", slug);
          return {
            title: p.title,
            startMin: minutes(p.start),
            endMin: minutes(p.end),
            category: p.category,
            description: p.description,
            image: p.image ?? match?.image,
            href: match ? detailsHref(match.kind, match.slug) : undefined,
          };
        })
        .sort((a, b) => a.startMin - b.startMin),
    })),
  };
}
