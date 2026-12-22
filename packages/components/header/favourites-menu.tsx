"use client";

import { detailsHref } from "@tringplay/helpers";
import { useFavouritesStore, useHydrated } from "@tringplay/hooks";
import { Heart } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { Popover } from "@tringplay/components/common";
import type { ContentSummary } from "@tringplay/types";

/** What the menu needs to show a favourite: its title and where it lives. */
export type FavouriteItem = Pick<ContentSummary, "kind" | "slug" | "title" | "subtitle">;

/**
 * Header heart. Lists the titles the viewer marked as favourite on a details page. Favourites are
 * saved in this browser (see `useFavouritesStore`); `items` is only used to look their titles up.
 */
export function FavouritesMenu({ items }: Readonly<{ items: FavouriteItem[] }>) {
  const hydrated = useHydrated(useFavouritesStore);
  const favourites = useFavouritesStore((s) => s.favourites);

  const saved = useMemo(() => {
    if (!hydrated) return [];
    const byKey = new Map(items.map((i) => [`${i.kind}/${i.slug}`, i]));
    return favourites.flatMap((key) => {
      const item = byKey.get(key);
      return item ? [item] : [];
    });
  }, [hydrated, items, favourites]);

  return (
    <Popover
      label={saved.length > 0 ? `Favourites, ${saved.length} saved` : "Favourites"}
      triggerClassName="relative p-1.5 text-muted-foreground hover:text-foreground"
      trigger={
        <>
          <Heart className={saved.length > 0 ? "size-4 fill-primary text-primary" : "size-4"} />
          {saved.length > 0 && (
            <span className="absolute -top-1 -right-1.5 grid min-w-3.5 place-items-center rounded-full border border-border bg-background px-1 text-[9px] leading-3.5 font-bold text-foreground tabular-nums">
              {saved.length}
            </span>
          )}
        </>
      }
    >
      {(close) => (
        <>
          <p className="px-2.5 py-1.5 text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
            Favourites
          </p>
          {saved.length === 0 ? (
            <p className="px-2.5 py-6 text-center text-[13px] text-muted-foreground">
              Nothing here yet. Tap Favourite on a title to save it.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto">
              {saved.map((item) => (
                <li key={`${item.kind}/${item.slug}`}>
                  <Link
                    href={detailsHref(item.kind, item.slug)}
                    onClick={close}
                    className="flex items-start gap-3 rounded-lg px-2.5 py-2.5 hover:bg-foreground/10"
                  >
                    <Heart className="mt-0.5 size-4 shrink-0 fill-primary text-primary" />
                    <span className="min-w-0 flex-1">
                      <span className="line-clamp-2 text-[13px] leading-snug font-semibold">
                        {item.title}
                      </span>
                      {item.subtitle && (
                        <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                          {item.subtitle}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </Popover>
  );
}
