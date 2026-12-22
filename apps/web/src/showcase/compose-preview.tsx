"use client";

import { SectionRenderer } from "@tringplay/components";
import { ContentDetails } from "@tringplay/components/details";
import { Footer } from "@tringplay/components/footer";
import { Header } from "@tringplay/components/header";
import { Hero } from "@tringplay/components/hero";
import { UI_STYLES, type DetailLayout, type UiComponent } from "@tringplay/constants";
import {
  buildThemeCss,
  getContentCatalog,
  getDetailsView,
  getNavItems,
  getRelatedContent,
  getVisibleSections,
  resolveCollection,
} from "@tringplay/core";
import { useEffect, useLayoutEffect, useState } from "react";

import type { ClientConfig, SectionConfig } from "@tringplay/schemas";

import {
  MESSAGE_COMPOSE,
  MESSAGE_COMPOSE_READY,
  MESSAGE_COMPOSE_SELECT,
  type ComposeBlock,
  type ComposeLayout,
} from "./types";

const UI_KEYS = Object.keys(UI_STYLES) as UiComponent[];

/** Keyword attributes for one wrapper. Only the ones given are written, so the rest inherit from <html>. */
const attrsOf = (ui: Partial<Record<UiComponent, string | undefined>>) =>
  Object.fromEntries(
    UI_KEYS.filter((k) => ui[k]).map((k) => [`data-ui-${k}`, ui[k] as string]),
  ) as Record<string, string>;

type Found = { owner: ClientConfig; section: SectionConfig };

/** The n-th visible section of a type, from the content client first and then from the other sample clients. */
function findSection(
  clients: ClientConfig[],
  content: ClientConfig,
  type: string,
  n: number,
  source?: string,
): Found | undefined {
  const chosen = source
    ? getVisibleSections(content).find((s) => s.id === source && s.type === type)
    : undefined;
  if (chosen) return { owner: content, section: chosen };
  for (const owner of [content, ...clients.filter((c) => c !== content)]) {
    const all = getVisibleSections(owner).filter((s) => s.type === type);
    if (all.length) return { owner, section: all[n % all.length] as SectionConfig };
  }
  return undefined;
}

function Block({
  block,
  index,
  layout,
  clients,
  content,
}: Readonly<{
  block: ComposeBlock;
  index: number;
  layout: ComposeLayout;
  clients: ClientConfig[];
  content: ClientConfig;
}>) {
  // Blocks of the same component show different sample content.
  const n = layout.blocks
    .slice(0, index)
    .filter((b) => b.component === block.component && b.visible).length;
  let body: React.ReactNode = null;

  if (block.component === "hero") {
    body = <Hero hero={{ ...content.client.hero, layout: block.variant as never }} />;
  } else {
    const found = findSection(clients, content, block.component, n, block.source);
    if (!found) {
      body = (
        <p className="px-8 py-10 text-sm text-muted-foreground">
          No sample {block.component} content to show.
        </p>
      );
    } else {
      const { owner, section } = found;
      let next = { ...section, title: block.title || section.title } as SectionConfig;
      if (block.component === "ad") {
        next = {
          ...next,
          layout: block.variant === "card" ? "card" : "banner",
          tone: block.variant === "solid" ? "solid" : "image",
        } as SectionConfig;
      } else if (block.variant !== "default") {
        next = { ...next, display: block.variant } as SectionConfig;
      } else {
        next = { ...next, display: "default" } as SectionConfig;
      }
      const entries =
        next.type === "collection" || next.type === "top10"
          ? resolveCollection(owner, next)
          : undefined;
      body = (
        <SectionRenderer
          section={next}
          entries={entries}
          previews={owner.client.motionThumbnails}
        />
      );
    }
  }

  const selected = layout.selectedId === block.id;
  return (
    <div
      data-block-id={block.id}
      {...attrsOf({
        card: block.card,
        rail: block.rail,
        heading: block.heading,
        top10: block.top10,
      })}
      className="relative cursor-pointer"
      style={selected ? { outline: "2px solid var(--primary)", outlineOffset: -2 } : undefined}
    >
      {body}
    </div>
  );
}

/**
 * The visual builder's real preview: the draft layout drawn by the production components. It waits for
 * the layout from its parent (postMessage), keeps links from navigating, and reports clicks on a block
 * (`data-block-id`) so the builder can select it.
 */
export function ComposePreview({ clients }: Readonly<{ clients: ClientConfig[] }>) {
  const [layout, setLayout] = useState<ComposeLayout | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      const data = e.data as { type?: string; layout?: ComposeLayout } | null;
      if (data?.type === MESSAGE_COMPOSE && data.layout) setLayout(data.layout);
    };
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target?.closest?.("a")) e.preventDefault();
      const id = target?.closest?.("[data-block-id]")?.getAttribute("data-block-id");
      window.parent.postMessage(
        { type: MESSAGE_COMPOSE_SELECT, id: id ?? null },
        window.location.origin,
      );
    };
    window.addEventListener("message", onMessage);
    document.addEventListener("click", onClick, true);
    window.parent.postMessage({ type: MESSAGE_COMPOSE_READY }, window.location.origin);
    return () => {
      window.removeEventListener("message", onMessage);
      document.removeEventListener("click", onClick, true);
    };
  }, []);

  useLayoutEffect(() => {
    const root = document.documentElement;
    for (const key of UI_KEYS) root.setAttribute(`data-ui-${key}`, UI_STYLES[key][0]);
    root.setAttribute("data-ui-background", layout?.background ?? "classic");
    root.setAttribute("data-showcase-ready", "");
    let style = document.getElementById("compose-theme") as HTMLStyleElement | null;
    if (!style) {
      style = document.createElement("style");
      style.id = "compose-theme";
      document.head.appendChild(style);
    }
    const base = clients[0];
    if (layout && base) {
      const css = buildThemeCss({
        ...base.theme,
        colors: layout.colors as typeof base.theme.colors,
        radius: layout.radius,
      });
      style.textContent = css;
    }
  }, [layout, clients]);

  // Picking a layer in Studio brings that block into view (clearing the sticky header).
  const selectedId = layout?.selectedId;
  useEffect(() => {
    if (!selectedId) return;
    const el = [...document.querySelectorAll("[data-block-id]")].find(
      (n) => n.getAttribute("data-block-id") === selectedId,
    );
    if (!(el instanceof HTMLElement)) return;
    el.style.scrollMarginTop = "72px"; // clear the sticky header
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [selectedId]);

  const content = layout
    ? (clients.find((c) => c.client.id === layout.content) ?? clients[0])
    : undefined;
  if (!layout || !content) return null;

  const nav = getNavItems(content);
  const items = layout.header.nav.map((label, i) => ({
    ...(nav[i % nav.length] as (typeof nav)[number]),
    label,
    id: `nav-${i}`,
    href: i === 0 ? "/preview" : (nav[i % nav.length]?.href ?? "/"),
  }));
  const header = (
    <div
      data-block-id="__header"
      {...attrsOf({ header: layout.header.look })}
      style={
        layout.selectedId === "__header"
          ? { outline: "2px solid var(--primary)", outlineOffset: -2 }
          : undefined
      }
    >
      <Header
        brandName={layout.header.logoText}
        logo={content.client.brand.logo}
        nav={items}
        userInitials={content.client.user.initials}
      />
    </div>
  );
  const footer = layout.footer.visible ? (
    <div
      data-block-id="__footer"
      {...attrsOf({ footer: layout.footer.look })}
      style={
        layout.selectedId === "__footer"
          ? { outline: "2px solid var(--primary)", outlineOffset: -2 }
          : undefined
      }
    >
      <Footer
        client={{
          ...content.client,
          brand: { ...content.client.brand, name: layout.header.logoText },
        }}
      />
    </div>
  ) : null;

  if (layout.page === "details") {
    const catalog = getContentCatalog(content);
    const item = catalog.find((c) => c.kind === "video") ?? catalog[0];
    const look =
      layout.blocks.find(
        (b) => b.visible && b.component === "rail" && (b.card || b.rail || b.heading),
      ) ?? layout.blocks.find((b) => b.visible && (b.card || b.rail || b.heading));
    return (
      <div id="showcase-root">
        {header}
        {item ? (
          // The rail looks picked for the home page (card, rail, heading) carry over to the related rail.
          <div {...attrsOf({ card: look?.card, rail: look?.rail, heading: look?.heading })}>
            <ContentDetails
              content={item}
              related={getRelatedContent(catalog, item)}
              view={{
                ...getDetailsView(content, item.kind),
                layout: layout.detailsLayout as DetailLayout,
              }}
            />
          </div>
        ) : null}
        {footer}
      </div>
    );
  }

  const blocks = layout.blocks.filter((b) => b.visible);
  return (
    <div id="showcase-root">
      {header}
      {blocks.length === 0 && (
        <div className="mx-auto max-w-xl px-6 py-24 text-center">
          <p className="text-lg font-semibold">This page is empty</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Add a hero, rail, top 10 or any other component from the builder’s left panel.
          </p>
        </div>
      )}
      {layout.blocks.map(
        (b, i) =>
          b.visible && (
            <Block
              key={b.id}
              block={b}
              index={i}
              layout={layout}
              clients={clients}
              content={content}
            />
          ),
      )}
      {footer}
    </div>
  );
}
