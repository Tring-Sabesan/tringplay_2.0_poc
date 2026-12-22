import { contentHref, detailsHref, watchHref } from "@tringplay/helpers";
import { CalendarClock, ChevronLeft } from "lucide-react";
import Link from "next/link";

import { DescriptionBlock, InfoBlock, RelatedBlock } from "@tringplay/components/details";
import type { PlayerBlockType } from "@tringplay/constants";
import type { ContentDetail } from "@tringplay/types";

import { PlayerStage } from "./player-stage";

export type PlayerViewProps = {
  autoplay: boolean;
  backLabel: string;
  blocks: PlayerBlockType[];
  relatedTitle?: string;
};

const RELATED_TITLE = { video: "Up next", live: "More live", podcast: "More episodes" } as const;

/** A scheduled live event has nothing to play yet. */
function NotStarted({ content }: Readonly<{ content: ContentDetail & { kind: "live" } }>) {
  return (
    <div className="grid size-full place-items-center p-6 text-center">
      <div className="grid justify-items-center gap-3">
        <span className="flex w-14 flex-col items-center overflow-hidden rounded-lg bg-white/10">
          <span className="w-full bg-primary py-0.5 text-[10px] font-extrabold text-primary-foreground uppercase">
            {content.month}
          </span>
          <span className="py-1 text-2xl font-extrabold">{content.day}</span>
        </span>
        <span className="inline-flex items-center gap-2 text-sm font-semibold">
          <CalendarClock className="size-4" />
          Starts {content.startsAt}
        </span>
      </div>
    </div>
  );
}

/**
 * The watch page: a full-screen player with a slim back bar, nothing else by default. A client can
 * add `info` / `description` / `related` blocks below it (client.json `player.blocks`). Playback is
 * the media provider's job (see PlayerStage); this layout is the same for every client.
 */
export function ContentPlayer({
  content,
  related,
  view,
}: Readonly<{
  content: ContentDetail;
  related: ContentDetail[];
  view: PlayerViewProps;
}>) {
  const next = related[0];
  const hasRelated = view.blocks.includes("related") && related.length > 0;
  const main = view.blocks.filter((b) => b !== "related");

  return (
    <div>
      <section className="relative h-dvh w-full">
        {content.kind === "live" && content.status === "upcoming" ? (
          <NotStarted content={content} />
        ) : (
          <PlayerStage
            content={content}
            autoplay={view.autoplay}
            nextHref={next ? watchHref(next.kind, next.slug) : undefined}
          />
        )}
        <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/70 to-transparent px-[clamp(16px,3vw,44px)] pt-4 pb-10">
          <Link
            href={
              content.fromProvider
                ? detailsHref(content.kind, content.slug)
                : contentHref(content.kind, content.title)
            }
            transitionTypes={["nav-back"]}
            className="pointer-events-auto inline-flex max-w-full items-center gap-2 text-sm font-semibold hover:opacity-80"
          >
            <ChevronLeft className="size-5 shrink-0" />
            <span className="truncate">
              {content.fromProvider ? view.backLabel : content.title}
            </span>
            <span className="sr-only">{view.backLabel}</span>
          </Link>
        </div>
      </section>

      {(main.length > 0 || hasRelated) && (
        <div
          className={`mx-auto grid max-w-[1440px] grid-cols-[minmax(0,1fr)] gap-8 bg-background px-[clamp(16px,3vw,44px)] py-8 text-foreground lg:gap-10 ${
            hasRelated ? "lg:grid-cols-[minmax(0,1fr)_360px]" : ""
          }`}
        >
          <div className="grid min-w-0 content-start gap-6">
            {main.map((type) => (
              <div key={type} className="min-w-0 empty:hidden">
                {type === "info" && <InfoBlock content={content} showMeta />}
                {type === "description" && <DescriptionBlock content={content} />}
              </div>
            ))}
          </div>
          {hasRelated && (
            <RelatedBlock
              content={content}
              related={related}
              linkTo="watch"
              title={view.relatedTitle ?? RELATED_TITLE[content.kind]}
            />
          )}
        </div>
      )}
    </div>
  );
}
