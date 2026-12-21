import { PLACEHOLDER_IMAGE, type DetailBlockType, type DetailHeight } from "@tringplay/constants";
import { COLLECTION_TYPE_LABEL } from "@tringplay/constants";
import { contentHref, detailsHref, watchHref } from "@tringplay/helpers";
import { cn } from "@tringplay/utilities";
import { ChevronLeft, Lock, Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";

import { ScrollRail } from "@tringplay/components/carousel";
import { Badge } from "@tringplay/components/common";
import { ContentCard, ContentRow } from "@tringplay/components/content-card";
import { DisplayHeading } from "@tringplay/components/content-card/display-heading";
import { EpgGrid } from "@tringplay/components/epg";
import type { ContentDetail, Epg } from "@tringplay/types";

import { DetailActions } from "./detail-actions";
import { DETAIL_BUTTON } from "./detail-styles";
import { ExpandableText } from "./expandable-text";

import type { ReactNode } from "react";

/** The client's resolved details layout for one content kind (see `getDetailsView` in core). */
export type DetailsViewProps = {
  layout: "sidebar" | "stacked" | "backdrop" | "cinematic" | "split" | "editorial";
  height?: DetailHeight;
  blocks: DetailBlockType[];
  relatedTitle?: string;
  back: { label: string; href: string };
};

/** `details_page.<kind>.height` for the `cinematic` header. */
export const CINEMATIC_HEIGHT = {
  default: "h-[560px] sm:h-[480px]",
  tall: "h-[680px] sm:h-[640px]",
  screen: "h-[calc(100svh-57px)] min-h-[560px]",
} as const;

const RELATED_TITLE = {
  video: "Up next",
  live: "More live",
  podcast: "More episodes",
} as const;

function metaFor(content: ContentDetail): string[] {
  switch (content.kind) {
    case "video":
      return [content.time, content.duration].filter((v): v is string => !!v);
    case "live":
      return content.status === "live"
        ? [content.channelName, `${content.watching} watching`, content.slot].filter(
            (v): v is string => !!v,
          )
        : [content.startsAt].filter((v): v is string => !!v);
    case "podcast":
      return [content.show, content.episode, content.duration];
  }
}

/** A still image only. Playback belongs to the separate player page. */
function PosterBlock({ content }: Readonly<{ content: ContentDetail }>) {
  const live = content.kind === "live" && content.status === "live";
  const upcoming = content.kind === "live" && content.status === "upcoming";
  const square = content.kind === "podcast";
  return (
    <div
      className={`relative w-full overflow-hidden rounded-xl border border-border bg-card ${
        square ? "aspect-square max-w-[260px] shadow-2xl" : "aspect-video lg:aspect-[2/1]"
      }`}
    >
      <Image
        src={content.image ?? PLACEHOLDER_IMAGE}
        alt=""
        fill
        priority
        sizes={square ? "260px" : "(min-width: 1024px) 66vw, 100vw"}
        className="object-cover"
      />
      {(live || upcoming || content.kind === "video") && (
        <div className="absolute top-3 left-3 flex items-center gap-2">
          {live && <Badge kind="live" />}
          {upcoming && <Badge kind="event" />}
          {content.kind === "video" && <Badge kind={content.badge} />}
        </div>
      )}
    </div>
  );
}

/** Wide backdrop image. Still image only, no player. */
function BannerBlock({ content }: Readonly<{ content: ContentDetail }>) {
  return (
    <div className="relative aspect-[21/9] w-full overflow-hidden rounded-xl border border-border bg-card">
      <Image
        src={content.image ?? PLACEHOLDER_IMAGE}
        alt=""
        fill
        priority
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-background/80 via-transparent to-transparent" />
    </div>
  );
}

/** The only way to playback from here: a link to the separate player page. */
function WatchBlock({ content }: Readonly<{ content: ContentDetail }>) {
  if (content.kind === "live" && content.status === "upcoming") return null;
  const label =
    content.kind === "podcast"
      ? "Play episode"
      : content.kind === "live"
        ? "Watch live"
        : "Watch now";
  const locked = content.locked === true;
  return (
    <Link
      href={watchHref(content.kind, content.slug)}
      transitionTypes={["nav-forward"]}
      className={`${DETAIL_BUTTON} bg-primary text-primary-foreground hover:bg-primary/85`}
    >
      {locked ? <Lock className="size-4" /> : <Play className="size-4 fill-current" />}
      {locked ? "Unlock to watch" : label}
    </Link>
  );
}

export function InfoBlock({
  content,
  showMeta,
}: Readonly<{ content: ContentDetail; showMeta: boolean }>) {
  const meta = showMeta ? metaFor(content) : [];
  const live = content.kind === "live" && content.status === "live";
  return (
    <div className="min-w-0">
      <div className="mb-2.5 flex items-center gap-2.5">
        {live && <Badge kind="live" />}
        {content.kind === "video" && <Badge kind={content.badge} />}
        {!live && (
          <span className="text-[11px] font-bold tracking-widest text-primary uppercase">
            {content.category ?? content.kind}
          </span>
        )}
      </div>
      <h1 className="mb-3 text-[clamp(24px,3vw,36px)] leading-[1.1] font-extrabold tracking-tight">
        {content.title}
      </h1>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground empty:hidden">
        {meta.map((m, i) => (
          <span key={`${m}-${i}`} className="inline-flex items-center gap-2">
            {i > 0 && <span className="size-[3px] rounded-full bg-muted-foreground" />}
            {m}
          </span>
        ))}
      </div>
    </div>
  );
}

/** `editorial`: a small category line, a huge centred title and the facts as one line. */
function EditorialInfo({ content }: Readonly<{ content: ContentDetail }>) {
  const live = content.kind === "live" && content.status === "live";
  const meta = metaFor(content);
  return (
    <div className="min-w-0 text-center">
      <div className="mb-3 flex items-center justify-center gap-2.5">
        {live && <Badge kind="live" />}
        {content.kind === "video" && <Badge kind={content.badge} />}
        <span className="text-[11px] font-semibold tracking-[0.25em] text-muted-foreground uppercase">
          {COLLECTION_TYPE_LABEL[content.kind]}
          {content.category && <> · {content.category}</>}
        </span>
      </div>
      <h1
        className={cn(
          "leading-[0.95] font-black tracking-tighter text-balance",
          content.title.length > 24
            ? "text-[clamp(32px,5.2vw,68px)]"
            : "text-[clamp(40px,8vw,104px)]",
        )}
      >
        {content.title}
      </h1>
      {meta.length > 0 && <p className="mt-6 text-xs text-muted-foreground">{meta.join(" · ")}</p>}
    </div>
  );
}

/** `editorial`: related titles as rounded tiles, the same look as the home page's mosaic. */
function EditorialRelated({
  related,
  title,
}: Readonly<{ related: ContentDetail[]; title: string }>) {
  return (
    <section aria-label={title} className="py-8">
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)]">
        <DisplayHeading title={title} />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {related.slice(0, 8).map((r) => (
            <Link
              key={`${r.kind}-${r.slug}`}
              href={detailsHref(r.kind, r.slug)}
              className="group relative flex min-h-44 flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-border bg-secondary p-4 sm:aspect-[4/3]"
            >
              <Image
                src={r.image ?? PLACEHOLDER_IMAGE}
                alt=""
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />
              <span className="absolute inset-0 bg-linear-to-t from-background/90 via-background/30 to-background/10" />
              <span className="relative text-[10px] font-semibold tracking-[0.18em] text-foreground/70 uppercase">
                {r.category ?? COLLECTION_TYPE_LABEL[r.kind]}
              </span>
              <span className="relative text-base leading-tight font-extrabold tracking-tight sm:text-lg">
                {r.title}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function DescriptionBlock({
  content,
  lines = 3,
}: Readonly<{
  content: ContentDetail;
  /** Lines shown before "More". */
  lines?: 2 | 3 | 4;
}>) {
  if (!content.description) return null;
  return (
    <div className="max-w-[68ch]">
      <ExpandableText
        lines={lines}
        text={content.description}
        heading={content.title}
        className="text-sm leading-relaxed text-foreground/80"
      />
    </div>
  );
}

function factsFor(content: ContentDetail): [string, string | undefined][] {
  switch (content.kind) {
    case "video":
      return [
        ["Category", content.category],
        ["Published", content.time],
        ["Duration", content.duration],
      ];
    case "live":
      return content.status === "live"
        ? [
            ["Channel", content.channelName],
            ["Status", "Live now"],
            ["Time slot", content.slot],
          ]
        : [
            ["Status", "Upcoming"],
            ["Starts", content.startsAt],
          ];
    case "podcast":
      return [
        ["Show", content.show],
        ["Episode", content.episode],
        ["Category", content.category],
        ["Length", content.duration],
      ];
  }
}

function FactsBlock({ content }: Readonly<{ content: ContentDetail }>) {
  const facts = factsFor(content).filter((f): f is [string, string] => !!f[1]);
  if (facts.length === 0) return null;
  return (
    <dl className="flex flex-wrap gap-x-10 gap-y-4 border-t border-border pt-5 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-[11px] font-bold tracking-widest text-muted-foreground uppercase">
            {label}
          </dt>
          <dd className="mt-1">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function RelatedBlock({
  content,
  related,
  title,
  linkTo = "details",
}: Readonly<{
  content: ContentDetail;
  related: ContentDetail[];
  title: string;
  /** Where each row goes: its details page (default) or straight to its player page. */
  linkTo?: "details" | "watch";
}>) {
  if (related.length === 0) return null;
  return (
    <aside aria-label={title}>
      <h2 className="mb-2 text-lg font-extrabold tracking-tight">{title}</h2>
      <ul className="divide-y divide-border">
        {related.map((r) => (
          <li key={`${content.kind}-${r.kind}-${r.slug}`}>
            <ContentRow
              content={r}
              href={linkTo === "watch" ? watchHref(r.kind, r.slug) : contentHref(r.kind, r.title)}
            />
          </li>
        ))}
      </ul>
    </aside>
  );
}

/**
 * Details page body for all three flows (video, live, podcast): content information and related content only. There is no player here; the `watch` block is a plain link to the separate player page. What it shows and in which order
 * comes from the client's `details` config; nothing here is client-specific.
 * Podcast artwork sits beside the remaining blocks when `poster` is first.
 */
export function ContentDetails({
  content,
  related,
  view,
  epg,
}: Readonly<{
  content: ContentDetail;
  related: ContentDetail[];
  view: DetailsViewProps;
  /** TV guide for the `epg` block. Omit to skip it. */
  epg?: Epg;
}>) {
  const epgSection =
    view.blocks.includes("epg") && epg && epg.channels.length > 0 ? (
      <EpgGrid
        epg={epg}
        embedded
        focusCode={content.kind === "live" ? content.channelCode : undefined}
      />
    ) : null;
  const relatedTitle = view.relatedTitle ?? RELATED_TITLE[content.kind];
  const render = (type: DetailBlockType) => {
    switch (type) {
      case "poster":
        return <PosterBlock content={content} />;
      case "info":
        return (
          <InfoBlock
            content={content}
            showMeta={content.kind === "podcast" || !view.blocks.includes("facts")}
          />
        );
      case "banner":
        return <BannerBlock content={content} />;
      case "watch":
        return <WatchBlock content={content} />;
      case "actions":
        return <DetailActions content={content} />;
      case "description":
        return <DescriptionBlock content={content} lines={3} />;
      case "facts":
        return <FactsBlock content={content} />;
      case "related":
      case "epg":
        return null;
    }
  };

  const backLink = (
    <Link
      href={view.back.href}
      transitionTypes={["nav-back"]}
      className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
    >
      <ChevronLeft className="size-3.5" />
      {view.back.label}
    </Link>
  );

  const mainTypes = view.blocks.filter((b) => b !== "related" && b !== "epg");
  const hasRelated = view.blocks.includes("related");
  // Adjacent button blocks (watch, actions) share one row; empty blocks leave no gap.
  const BUTTONS: DetailBlockType[] = ["watch", "actions"];
  const items = (types: DetailBlockType[]) => {
    const groups: DetailBlockType[][] = [];
    for (const type of types) {
      const last = groups[groups.length - 1];
      if (BUTTONS.includes(type) && last && BUTTONS.includes(last[0]!)) last.push(type);
      else groups.push([type]);
    }
    return groups.map((group) => (
      <div
        key={group.join("+")}
        className={`min-w-0 empty:hidden ${group.length > 1 ? "flex flex-wrap items-center gap-2.5" : ""}`}
      >
        {group.map((type) => (
          <Fragment key={type}>{render(type)}</Fragment>
        ))}
      </div>
    ));
  };

  const relatedRail = hasRelated && related.length > 0 && (
    <ScrollRail title={relatedTitle} columns="sm:auto-cols-[minmax(200px,calc((100%-24px)/5.2))]">
      {related.map((r) => (
        <ContentCard
          key={`${r.kind}-${r.slug}`}
          href={detailsHref(r.kind, r.slug)}
          image={r.image}
          preview={r.preview}
          title={r.title}
          eyebrow={
            r.category && (
              <div className="mt-2 text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                {r.category}
              </div>
            )
          }
          overlay={
            <span className="absolute top-2 left-2 rounded-sm bg-background/75 px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider uppercase backdrop-blur-sm">
              {COLLECTION_TYPE_LABEL[r.kind]}
            </span>
          }
        />
      ))}
    </ScrollRail>
  );

  // Audio gets its own take on `cinematic`: cover art beside the info, episodes as a list.
  if ((view.layout === "cinematic" || view.layout === "split") && content.kind === "podcast") {
    const body = view.blocks.filter(
      (b) => b !== "poster" && b !== "banner" && b !== "related" && b !== "facts" && b !== "epg",
    );
    return (
      <div>
        <section className="relative isolate overflow-hidden">
          <Image
            src={content.image ?? PLACEHOLDER_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 scale-125 object-cover blur-3xl"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/70 to-background/40" />
          <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-4 pb-8">
            {backLink}
            <div className="mt-5 grid items-end gap-6 sm:min-h-[260px] sm:grid-cols-[240px_minmax(0,1fr)] sm:gap-8">
              <div className="relative mx-auto aspect-square w-48 overflow-hidden rounded-md shadow-2xl sm:mx-0 sm:w-60">
                <Image
                  src={content.image ?? PLACEHOLDER_IMAGE}
                  alt=""
                  fill
                  priority
                  sizes="240px"
                  className="object-cover"
                />
              </div>
              <div className="grid max-w-2xl min-w-0 gap-3.5">{items(body)}</div>
            </div>
          </div>
        </section>
        {hasRelated && related.length > 0 && (
          <section
            aria-label={relatedTitle}
            className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-7"
          >
            <h2 className="mb-2 text-[19px] font-extrabold tracking-tight">{relatedTitle}</h2>
            <ul className="grid gap-x-10 lg:grid-cols-2">
              {related.map((r) => (
                <li key={`${r.kind}-${r.slug}`} className="border-b border-border">
                  <ContentRow content={r} href={detailsHref(r.kind, r.slug)} />
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  }

  // Magazine look, matching the editorial home page: centred header, wide rounded artwork card,
  // facts in one row, related as rounded tiles. Blocks keep their configured order and toggles.
  if (view.layout === "editorial") {
    const head = view.blocks.filter(
      (b) => b !== "poster" && b !== "banner" && b !== "related" && b !== "facts" && b !== "epg",
    );
    const square = content.kind === "podcast";
    // `info` gets the editorial header; each run of other blocks goes through `items` so the
    // watch and actions buttons still share one row.
    const headItems = (types: DetailBlockType[]) => {
      const out: ReactNode[] = [];
      let run: DetailBlockType[] = [];
      const flush = () => {
        if (run.length > 0) out.push(...items(run));
        run = [];
      };
      for (const type of types) {
        if (type === "info") {
          flush();
          out.push(<EditorialInfo key="info" content={content} />);
        } else run.push(type);
      }
      flush();
      return out;
    };
    return (
      <div>
        <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] pt-6 pb-8">
          {backLink}
          <div className="mx-auto mt-6 grid max-w-3xl gap-6 sm:mt-8 [&_.tp-btn]:px-7 [&_.tp-btn]:py-3 [&_.tp-btn]:text-[15px] [&>div]:justify-center [&>div]:text-center [&>div:not(:first-child)]:mx-auto">
            {headItems(head)}
          </div>
          <div
            className={`relative mt-10 overflow-hidden rounded-[28px] border border-border bg-card ${
              square ? "mx-auto aspect-square max-w-sm" : "aspect-[16/9] sm:aspect-[21/9]"
            }`}
          >
            <Image
              src={content.image ?? PLACEHOLDER_IMAGE}
              alt=""
              fill
              priority
              sizes={square ? "384px" : "(min-width: 1440px) 1352px, 100vw"}
              className="object-cover"
            />
          </div>
          {view.blocks.includes("facts") && (
            <div className="mx-auto mt-8 max-w-3xl [&>div>dl]:justify-between">
              {items(["facts"])}
            </div>
          )}
        </div>
        {hasRelated && related.length > 0 && (
          <EditorialRelated related={related} title={relatedTitle} />
        )}
        {epgSection}
      </div>
    );
  }

  if (view.layout === "cinematic") {
    const body = view.blocks.filter(
      (b) => b !== "poster" && b !== "banner" && b !== "related" && b !== "facts" && b !== "epg",
    );
    const showFacts = view.blocks.includes("facts");
    const square = content.kind === "podcast";
    return (
      <div>
        <section className="relative isolate overflow-hidden">
          <Image
            src={content.image ?? PLACEHOLDER_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className={`-z-20 object-cover ${square ? "scale-110 blur-2xl" : ""}`}
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/55 to-background/10" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/90 via-background/40 to-transparent" />
          <div
            className={`mx-auto flex max-w-[1440px] flex-col gap-6 px-[clamp(16px,3vw,44px)] py-4 pb-6 ${CINEMATIC_HEIGHT[view.height ?? "default"]}`}
          >
            {backLink}
            <div className="flex flex-1 items-center justify-between gap-8">
              <div className="grid max-w-2xl min-w-0 gap-3.5">
                {items(body)}
                {showFacts && <div className="[&>dl]:border-0 [&>dl]:pt-0">{items(["facts"])}</div>}
              </div>
              {square && (
                <div className="relative hidden aspect-square w-60 shrink-0 overflow-hidden rounded-md shadow-2xl md:block">
                  <Image
                    src={content.image ?? PLACEHOLDER_IMAGE}
                    alt=""
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          </div>
        </section>
        {relatedRail}
        {epgSection}
      </div>
    );
  }

  if (view.layout === "split") {
    const body = view.blocks.filter(
      (b) => b !== "poster" && b !== "banner" && b !== "related" && b !== "facts" && b !== "epg",
    );
    return (
      <div>
        <section className="relative isolate overflow-hidden border-b border-border">
          <Image
            src={content.image ?? PLACEHOLDER_IMAGE}
            alt=""
            fill
            sizes="100vw"
            className="-z-20 scale-125 object-cover opacity-70 blur-3xl"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-b from-background/60 to-background" />
          <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-4 pb-10">
            {backLink}
            <div className="mt-5 grid items-center gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-12">
              <div className="relative aspect-video overflow-hidden rounded-xl border border-border shadow-2xl shadow-black/60">
                <Image
                  src={content.image ?? PLACEHOLDER_IMAGE}
                  alt=""
                  fill
                  priority
                  sizes="(min-width: 1024px) 55vw, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="grid min-w-0 gap-3.5">
                {items(body)}
                {view.blocks.includes("facts") && (
                  <div className="[&>dl]:border-0 [&>dl]:pt-0">{items(["facts"])}</div>
                )}
              </div>
            </div>
          </div>
        </section>
        {relatedRail}
        {epgSection}
      </div>
    );
  }

  if (view.layout === "backdrop") {
    const body = view.blocks.filter(
      (b) => b !== "poster" && b !== "banner" && b !== "related" && b !== "epg",
    );
    const split = body.findIndex((b) => b === "facts");
    const top = split === -1 ? body : body.slice(0, split);
    const rest = split === -1 ? [] : body.slice(split);
    return (
      <div>
        <section className="relative isolate overflow-hidden">
          <Image
            src={content.image ?? PLACEHOLDER_IMAGE}
            alt=""
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-background/70 to-background/30" />
          <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/80 to-transparent" />
          <div className="mx-auto flex min-h-[min(46vh,360px)] max-w-[1440px] flex-col justify-between gap-8 px-[clamp(16px,3vw,44px)] py-5 pb-8">
            {backLink}
            <div className="grid max-w-3xl gap-4">{items(top)}</div>
          </div>
        </section>
        {(rest.length > 0 || hasRelated) && (
          <div className="mx-auto grid max-w-[1440px] gap-8 px-[clamp(16px,3vw,44px)] py-6">
            {rest.length > 0 && <div className="grid max-w-3xl gap-4">{items(rest)}</div>}
            {hasRelated && (
              <RelatedBlock content={content} related={related} title={relatedTitle} />
            )}
          </div>
        )}
        {epgSection}
      </div>
    );
  }

  const besideArtwork = content.kind === "podcast" && mainTypes[0] === "poster";
  const main = besideArtwork ? (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6 sm:grid-cols-[260px_minmax(0,1fr)] sm:gap-8">
      {items(["poster"])}
      <div className="grid min-w-0 content-start gap-6">{items(mainTypes.slice(1))}</div>
    </div>
  ) : (
    <div className="grid min-w-0 content-start gap-6">{items(mainTypes)}</div>
  );

  const sidebar = view.layout === "sidebar";
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-[clamp(16px,3vw,44px)] py-6">
        {backLink}

        <div
          className={`mt-4 grid grid-cols-[minmax(0,1fr)] gap-8 lg:gap-10 ${
            sidebar && hasRelated ? "lg:grid-cols-[minmax(0,1fr)_360px]" : ""
          }`}
        >
          {main}
          {hasRelated && <RelatedBlock content={content} related={related} title={relatedTitle} />}
        </div>
      </div>
      {epgSection}
    </>
  );
}
