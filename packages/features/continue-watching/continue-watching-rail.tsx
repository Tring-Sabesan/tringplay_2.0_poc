"use client";

import { ScrollRail } from "@tringplay/components/carousel";
import { LockBadge } from "@tringplay/components/common";
import { ContentCard } from "@tringplay/components/content-card";
import { watchHref } from "@tringplay/helpers";
import {
  DEFAULT_PROFILE_ID,
  isInProgress,
  useHydrated,
  useWatchProgressStore,
} from "@tringplay/hooks";
import { X } from "lucide-react";
import { useMemo } from "react";

import type { ContentSummary } from "@tringplay/types";

const COLUMNS = "sm:grid-cols-none sm:auto-cols-[minmax(240px,calc((100%-18px)/4.4))]";
const MAX_ITEMS = 12;

function minutesLeft(position: number, duration: number): string {
  const min = Math.max(1, Math.round((duration - position) / 60));
  return `${min} min left`;
}

/** Titles the viewer started and did not finish, newest first. Renders nothing when there are none. */
export function ContinueWatchingRail({ items }: Readonly<{ items: ContentSummary[] }>) {
  const ready = useHydrated(useWatchProgressStore);
  const entries = useWatchProgressStore((s) => s.entries);
  const remove = useWatchProgressStore((s) => s.remove);

  const byKey = useMemo(() => new Map(items.map((i) => [`${i.kind}/${i.slug}`, i])), [items]);
  const rows = useMemo(
    () =>
      Object.entries(entries)
        .filter(([, e]) => e.profileId === DEFAULT_PROFILE_ID && isInProgress(e))
        .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
        .flatMap(([key, entry]) => {
          const item = byKey.get(`${entry.kind}/${entry.slug}`);
          return item ? [{ key, entry, item }] : [];
        })
        .slice(0, MAX_ITEMS),
    [entries, byKey],
  );

  if (!ready || rows.length === 0) return null;
  return (
    <ScrollRail title="Continue watching" columns={COLUMNS}>
      {rows.map(({ key, entry, item }) => (
        <div key={key} className="group/card relative min-w-0">
          <ContentCard
            href={watchHref(item.kind, item.slug)}
            image={item.image}
            preview={item.preview}
            sizes="(min-width: 1024px) 20vw, 50vw"
            title={item.title}
            meta={
              <div className="mt-0.5 line-clamp-1 text-[11px] text-muted-foreground">
                {minutesLeft(entry.position, entry.duration)}
              </div>
            }
            overlay={
              <>
                {item.locked && <LockBadge />}
                <span className="absolute inset-x-0 bottom-0 h-1 bg-background/60">
                  <span
                    className="block h-full bg-primary"
                    style={{ width: `${Math.min(100, (entry.position / entry.duration) * 100)}%` }}
                  />
                </span>
              </>
            }
          />
          <button
            type="button"
            aria-label={`Remove ${item.title} from continue watching`}
            onClick={() => remove(key)}
            className="absolute top-1.5 right-1.5 grid size-7 cursor-pointer place-items-center rounded-full bg-background/75 opacity-0 transition-opacity group-focus-within/card:opacity-100 group-hover/card:opacity-100 hover:bg-background max-sm:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
    </ScrollRail>
  );
}
