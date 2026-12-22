"use client";

import { ScrollRail } from "@tringplay/components/carousel";
import { LockBadge } from "@tringplay/components/common";
import { ContentCard } from "@tringplay/components/content-card";
import { detailsHref } from "@tringplay/helpers";
import { DEFAULT_PROFILE_ID, useHydrated, useWatchProgressStore } from "@tringplay/hooks";
import { useMemo } from "react";

import type { ContentSummary } from "@tringplay/types";

const COLUMNS = "sm:grid-cols-none sm:auto-cols-[minmax(240px,calc((100%-18px)/4.4))]";
const MAX_ITEMS = 12;

/**
 * "Because you watched": unwatched titles from the categories the viewer has watched most,
 * computed in the browser from this device's history. With no history there is nothing to base a
 * recommendation on, so it renders nothing rather than guessing.
 */
export function RecommendedRail({ items }: Readonly<{ items: ContentSummary[] }>) {
  const ready = useHydrated(useWatchProgressStore);
  const entries = useWatchProgressStore((s) => s.entries);

  const picks = useMemo(() => {
    const mine = Object.values(entries).filter((e) => e.profileId === DEFAULT_PROFILE_ID);
    if (mine.length === 0) return [];
    const byKey = new Map(items.map((i) => [`${i.kind}/${i.slug}`, i]));
    const seen = new Set(mine.map((e) => `${e.kind}/${e.slug}`));
    const weight = new Map<string, number>();
    for (const e of mine) {
      const category = byKey.get(`${e.kind}/${e.slug}`)?.category;
      if (category) weight.set(category, (weight.get(category) ?? 0) + 1);
    }
    return items
      .map((item, index) => ({ item, index, score: weight.get(item.category ?? "") ?? 0 }))
      .filter(
        ({ item, score }) =>
          score > 0 && item.live !== "upcoming" && !seen.has(`${item.kind}/${item.slug}`),
      )
      .sort((a, b) => b.score - a.score || a.index - b.index)
      .slice(0, MAX_ITEMS)
      .map(({ item }) => item);
  }, [entries, items]);

  if (!ready || picks.length === 0) return null;
  return (
    <ScrollRail
      title="Recommended for you"
      subtitle="Based on what you have watched on this device"
      columns={COLUMNS}
    >
      {picks.map((item) => (
        <ContentCard
          key={`${item.kind}/${item.slug}`}
          href={detailsHref(item.kind, item.slug)}
          image={item.image}
          preview={item.preview}
          sizes="(min-width: 1024px) 20vw, 50vw"
          title={item.title}
          meta={
            item.subtitle && (
              <div className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                {item.subtitle}
              </div>
            )
          }
          overlay={item.locked && <LockBadge />}
        />
      ))}
    </ScrollRail>
  );
}
