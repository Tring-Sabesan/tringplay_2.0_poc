import { contentHref, pickPreview, slugify } from "@tringplay/helpers";

import { AdSection } from "@tringplay/components/ads";
import { ScrollRail } from "@tringplay/components/carousel";
import {
  ChannelCard,
  CollectionSection,
  ContentCard,
  EventCard,
  HeadlinesSection,
  MosaicSection,
  PodcastSquareCard,
  PodcastWaveSection,
  ProviderRail,
  RankingSection,
  StoryCard,
} from "@tringplay/components/content-card";
import { TopicsSection } from "@tringplay/components/content-card/topics-section";
import { Hero } from "@tringplay/components/hero";
import type { SectionConfig } from "@tringplay/schemas";
import type { CollectionEntry } from "@tringplay/types";

/**
 * Maps a section (by `type`) to its component. The type is already the component the section's
 * variant picked (see `resolveSection`), so this never looks at section names, counts or order.
 * Add a new component here and to SECTION_COMPONENTS.
 */
export function SectionRenderer({
  section,
  entries = [],
  previews = [],
}: Readonly<{
  section: SectionConfig;
  /** Resolved items of a `collection` section (see `resolveCollection` in core). */
  entries?: CollectionEntry[];
  /** The client's `motionThumbnails`: hover clips for video cards. */
  previews?: readonly string[];
}>) {
  switch (section.type) {
    case "hero":
      if (!section.heroOptions) return null;
      return (
        <Hero hero={{ ...section.heroOptions, image: section.image, slides: section.slides }} />
      );
    case "provider-playlist":
      return (
        <ProviderRail
          contentId={section.contentId}
          title={section.title}
          subtitle={section.subtitle}
          variant={section.display === "default" ? undefined : section.display}
        />
      );
    case "channels":
      return (
        <ScrollRail
          title={section.title}
          live={section.live}
          columns="sm:grid-cols-none sm:auto-cols-[minmax(240px,calc((100%-18px)/4.4))]"
        >
          {section.items.map((c) => (
            <ChannelCard key={c.code} href={contentHref("live", c.show)} {...c} />
          ))}
        </ScrollRail>
      );
    case "rail":
      if (section.display === "headlines") return <HeadlinesSection section={section} />;
      if (section.display === "mosaic") return <MosaicSection section={section} />;
      const portrait = section.display === "portrait";
      return (
        <ScrollRail
          title={section.title}
          subtitle={section.subtitle}
          columns={
            portrait
              ? "auto-cols-[calc(42%+8px)] sm:auto-cols-[minmax(158px,calc((100%-36px)/7.2+8px))]"
              : "sm:auto-cols-[minmax(200px,calc((100%-24px)/5.2))]"
          }
        >
          {section.items.map((it) => (
            <StoryCard
              key={it.title}
              aspect={portrait ? "portrait" : undefined}
              href={contentHref("video", it.title)}
              preview={pickPreview(previews, slugify(it.title))}
              {...it}
            />
          ))}
        </ScrollRail>
      );
    case "schedule":
      return (
        <ScrollRail
          title={section.title}
          columns="sm:auto-cols-[minmax(240px,calc((100%-30px)/6))]"
        >
          {section.items.map((e) => (
            <EventCard key={e.title} href={contentHref("live", e.title)} {...e} />
          ))}
        </ScrollRail>
      );
    case "podcast-square":
      if (section.display === "wave") return <PodcastWaveSection section={section} />;
      return (
        <ScrollRail
          title={section.title}
          subtitle={section.subtitle}
          columns="auto-cols-[44%] sm:auto-cols-[minmax(170px,calc((100%-30px)/6.2))]"
        >
          {section.items.map((it) => (
            <PodcastSquareCard key={it.title} href={contentHref("podcast", it.title)} {...it} />
          ))}
        </ScrollRail>
      );
    case "top10":
      if (entries.length === 0) return null;
      if (section.display === "list") return <RankingSection section={section} entries={entries} />;
      return (
        <ScrollRail
          title={section.title}
          subtitle={section.subtitle}
          columns="auto-cols-[62%] sm:auto-cols-[minmax(220px,calc((100%-72px)/4.2))]"
        >
          {entries.map((e, i) => (
            <ContentCard
              key={`${e.type}/${e.href}`}
              href={e.href}
              image={e.image}
              preview={e.preview}
              sizes="(min-width: 1024px) 24vw, 62vw"
              title={e.title}
              titleLines={1}
              meta={
                e.subtitle && (
                  <div className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                    {e.subtitle}
                  </div>
                )
              }
              overlay={
                <>
                  <span className="absolute inset-x-0 bottom-0 h-3/5 bg-linear-to-t from-background/90 to-transparent top10-tag:hidden" />
                  <span
                    aria-hidden="true"
                    className="absolute bottom-1 left-3 text-6xl leading-none font-black tracking-tighter text-foreground drop-shadow-lg sm:text-7xl top10-tag:hidden"
                  >
                    {i + 1}
                  </span>
                  {/* Tag style: a "Top 10" tag with the rank instead of the big number. */}
                  <span className="absolute top-0 left-2 hidden rounded-b-sm bg-primary px-1.5 pt-1 pb-1.5 text-center text-[9px] leading-none font-black tracking-wide text-primary-foreground uppercase top10-tag:block">
                    Top 10
                    <span className="mt-0.5 block text-base">#{i + 1}</span>
                  </span>
                </>
              }
            />
          ))}
        </ScrollRail>
      );
    case "collection":
      if (entries.length === 0) return null;
      return (
        <CollectionSection
          title={section.title}
          description={section.description ?? section.subtitle}
          image={section.image}
          imagePosition={section.imagePosition}
          entries={entries}
        />
      );
    case "ad":
      return <AdSection section={section} />;
    case "topics":
      return <TopicsSection section={section} />;
  }
}
