import { SectionRenderer } from "@tringplay/components";
import { StoryCard } from "@tringplay/components/content-card";
import { ContentDetails } from "@tringplay/components/details";
import { Footer } from "@tringplay/components/footer";
import { Header } from "@tringplay/components/header";
import { Hero } from "@tringplay/components/hero";
import {
  UI_STYLES,
  type DetailBlockType,
  type DetailLayout,
  type UiComponent,
} from "@tringplay/constants";
import {
  buildThemeCss,
  findContent,
  getContentCatalog,
  getDetailsView,
  getNavItems,
  getRelatedContent,
  getVisibleSections,
  resolveCollection,
} from "@tringplay/core";
import { contentHref, pickPreview, slugify } from "@tringplay/helpers";
import { notFound } from "next/navigation";

import type { ClientConfig, SectionConfig, SectionOf } from "@tringplay/schemas";

import { UI_KIND } from "./constants";
import { PreviewBoot } from "./preview-boot";

import type { PreviewKind } from "./types";

const AUTO_HEIGHT: readonly PreviewKind[] = [
  "header",
  "card",
  "rail",
  "heading",
  "top10",
  "footer",
];

const UI_KEYS = Object.keys(UI_STYLES) as UiComponent[];

/** `data-ui-*` attributes for a set of keywords (every key falls back to its first, "classic", keyword). */
function uiAttrs(ui: Partial<Record<UiComponent, string>>): Record<string, string> {
  return Object.fromEntries(UI_KEYS.map((key) => [`data-ui-${key}`, ui[key] ?? UI_STYLES[key][0]]));
}

const hasItems =
  <T extends SectionConfig["type"]>(type: T) =>
  (s: SectionConfig): s is SectionOf<T> =>
    s.type === type;

function sample(base: ClientConfig) {
  const sections = getVisibleSections(base);
  const rails = sections.filter(hasItems("rail"));
  const rail = rails.find((s) => s.items.length >= 6) ?? rails[0];
  const top10 = sections.find(hasItems("top10"));
  const channels = sections.find(hasItems("channels"));
  return { sections, rail, top10, channels };
}

/** Nav with the first item pointing at the preview itself, so the header shows its active style. */
function previewNav(base: ClientConfig, path: string) {
  return getNavItems(base).map((item, i) => (i === 0 ? { ...item, href: path } : item));
}

function Content({
  kind,
  variant,
  base,
  clients,
}: Readonly<{
  kind: PreviewKind;
  variant: string;
  base: ClientConfig;
  clients: ClientConfig[];
}>) {
  const path = `/design-showcase/preview/${kind}/${variant}`;
  const { rail, top10, channels } = sample(base);
  const previews = base.client.motionThumbnails;
  const topEntries = top10 ? resolveCollection(base, top10) : [];
  const railSection = rail ? { ...rail, items: rail.items.slice(0, 8) } : undefined;

  switch (kind) {
    case "header":
      return (
        <Header
          brandName={base.client.brand.name}
          logo={base.client.brand.logo}
          nav={previewNav(base, path)}
          userInitials={base.client.user.initials}
        />
      );
    case "card":
      return (
        <div className="grid grid-cols-2 gap-4 px-6 py-8 sm:grid-cols-3 sm:px-8">
          {railSection?.items.slice(0, 3).map((it) => (
            <StoryCard
              key={it.title}
              href={contentHref("video", it.title)}
              preview={pickPreview(previews, slugify(it.title))}
              {...it}
            />
          ))}
        </div>
      );
    case "rail":
      return railSection ? <SectionRenderer section={railSection} previews={previews} /> : null;
    case "heading":
      return (
        <>
          {railSection && (
            <SectionRenderer
              section={{
                ...railSection,
                subtitle: "A subtitle sits under the title",
                items: railSection.items.slice(0, 5),
              }}
              previews={previews}
            />
          )}
          {channels && <SectionRenderer section={channels} previews={previews} />}
        </>
      );
    case "top10":
      return top10 ? (
        <SectionRenderer section={top10} entries={topEntries} previews={previews} />
      ) : null;
    case "footer":
      return <Footer client={base.client} />;
    case "hero-look":
      return <Hero hero={{ ...base.client.hero, layout: "thumbnails", height: "md" }} />;
    case "background":
      return (
        <>
          {railSection && <SectionRenderer section={railSection} previews={previews} />}
          {top10 && <SectionRenderer section={top10} entries={topEntries} previews={previews} />}
        </>
      );
    case "hero-layout":
      return (
        <Hero
          hero={{
            ...base.client.hero,
            layout: variant as ClientConfig["client"]["hero"]["layout"],
            height: "md",
          }}
        />
      );
    case "details": {
      const catalog = getContentCatalog(base);
      const content =
        findContent(catalog, "video", "dune-part-two") ?? catalog.find((c) => c.kind === "video");
      if (!content) return null;
      const blocks: DetailBlockType[] = [
        "poster",
        "info",
        "watch",
        "actions",
        "description",
        "facts",
        "related",
      ];
      return (
        <ContentDetails
          content={content}
          related={getRelatedContent(catalog, content)}
          view={{ ...getDetailsView(base, "video"), layout: variant as DetailLayout, blocks }}
        />
      );
    }
    case "theme":
      return (
        <>
          {/* No logo image: the default mark takes its colour from the theme. */}
          <Header
            brandName={base.client.brand.name}
            nav={previewNav(base, path)}
            userInitials={base.client.user.initials}
          />
          <Hero hero={{ ...base.client.hero, layout: "cinematic", height: "md" }} />
          {railSection && <SectionRenderer section={railSection} previews={previews} />}
        </>
      );
    case "client": {
      // `app-config` is the home page; `app-config:video` / `:live` / `:podcast` is that client's details page.
      const [clientId, page = "home"] = variant.split(":");
      const target = clients.find((c) => c.client.id === clientId);
      if (!target) notFound();
      const { client } = target;
      const header = (
        <Header
          brandName={client.brand.name}
          logo={client.brand.logo}
          nav={previewNav(target, path)}
          userInitials={client.user.initials}
        />
      );
      if (page !== "home") {
        const catalog = getContentCatalog(target);
        const content = catalog.find((c) => c.kind === page);
        if (!content) notFound();
        return (
          <>
            {header}
            <ContentDetails
              content={content}
              related={getRelatedContent(catalog, content)}
              view={getDetailsView(target, content.kind)}
            />
            <Footer client={client} />
          </>
        );
      }
      return (
        <>
          {header}
          <Hero hero={client.hero} />
          {getVisibleSections(target).map((section, i) => (
            <SectionRenderer
              key={i}
              section={section}
              previews={client.motionThumbnails}
              entries={
                section.type === "collection" || section.type === "top10"
                  ? resolveCollection(target, section)
                  : undefined
              }
            />
          ))}
          <Footer client={client} />
        </>
      );
    }
  }
}

/** One variant, rendered by the real components, inside the normal app shell. */
export function PreviewPage({
  kind,
  variant,
  clients,
}: Readonly<{
  kind: PreviewKind;
  variant: string;
  /** Every sample client, parsed with the production schema (the host decides where they come from). */
  clients: ClientConfig[];
}>) {
  const base = clients.find((c) => c.client.id === "app-config") ?? clients[0];
  if (!base) notFound();

  const uiKey = UI_KIND[kind];
  const clientId = kind === "client" ? variant.split(":")[0] : undefined;
  const ownClient = clientId ? clients.find((c) => c.client.id === clientId) : undefined;
  const attrs = ownClient
    ? uiAttrs(ownClient.client.ui)
    : uiAttrs(uiKey ? { [uiKey]: variant } : {});
  const lockedTheme = kind === "client" ? clientId : kind === "theme" ? variant : undefined;
  const content = <Content kind={kind} variant={variant} base={base} clients={clients} />;
  const auto = AUTO_HEIGHT.includes(kind);

  return (
    <>
      <style>{`html:not([data-showcase-ready]) body{opacity:0}body{min-height:0!important}header{view-transition-name:none!important}nextjs-portal{display:none!important}${auto ? "html{overflow:hidden}" : ""}`}</style>
      <PreviewBoot
        attrs={attrs}
        themes={clients.map((c) => ({ id: c.client.id, css: buildThemeCss(c.theme) }))}
        defaultTheme={base.client.id}
        lockedTheme={lockedTheme}
        autoHeight={auto}
      />
      <div id="showcase-root">{content}</div>
    </>
  );
}
