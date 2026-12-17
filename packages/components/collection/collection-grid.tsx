import { detailsHref } from "@tringplay/helpers";

import { Badge } from "@tringplay/components/common";
import { ContentCard } from "@tringplay/components/content-card";
import type { ContentDetail } from "@tringplay/types";

function subtitle(c: ContentDetail): string {
  switch (c.kind) {
    case "video":
      return [c.category, c.duration].filter(Boolean).join(" · ");
    case "live":
      return c.status === "live" ? (c.channelName ?? "Live") : (c.startsAt ?? "Upcoming");
    case "podcast":
      return `${c.show} · ${c.duration}`;
  }
}

/** A nav page (e.g. /top-stories): every matching piece of content as a card linking to its details page. */
export function CollectionGrid({
  title,
  items,
}: Readonly<{ title: string; items: ContentDetail[] }>) {
  return (
    <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-8">
      <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">Nothing here yet. Check back soon.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {items.map((c) => (
            <li key={`${c.kind}/${c.slug}`}>
              <ContentCard
                href={detailsHref(c.kind, c.slug)}
                image={c.image}
                aspect={c.kind === "podcast" ? "square" : "video"}
                sizes="(min-width: 1024px) 20vw, 50vw"
                title={c.title}
                overlay={
                  c.kind === "live" && c.status === "live" ? (
                    <span className="absolute top-2 left-2">
                      <Badge kind="live" />
                    </span>
                  ) : undefined
                }
                meta={<div className="text-xs text-muted-foreground">{subtitle(c)}</div>}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
