import { SECTION_COMPONENTS } from "@tringplay/constants";
import { z } from "zod";

import {
  clientSchema,
  featuresSchema,
  heroOptionsSchema,
  navigationSchema,
  PLAYLIST_COMPONENT_SET,
  providersSchema,
  themeSchema,
  type VariantConfig,
} from "./client-config";
import { contentSchema, type ContentConfig } from "./content-config";
import { templateSchema, type TemplateConfig } from "./template-config";

type Issue = { path: (string | number)[]; message: string };

/** Section component kinds that can be named as a variant without listing them in template.json. */
const BUILT_IN_VARIANTS: ReadonlySet<string> = new Set(SECTION_COMPONENTS);

/** Rail displays usable as a variant name with no template entry: `custom.variant: "headlines"` draws a rail with that display. */
const RAIL_DISPLAY_VARIANTS: ReadonlySet<string> = new Set(["mosaic", "portrait", "headlines"]);

const warned = new Set<string>();
/** Falls back are expected for API-driven pages, so they warn once instead of failing. */
function warnOnce(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(message);
}

/** The variant a section asked for, else the template default. `undefined` when neither exists. */
function pickVariant(
  template: TemplateConfig,
  requested: string | undefined,
  label: string,
): VariantConfig | undefined {
  const find = (name: string): VariantConfig | undefined =>
    template.variants[name] ??
    (BUILT_IN_VARIANTS.has(name) ? ({ component: name } as VariantConfig) : undefined) ??
    (RAIL_DISPLAY_VARIANTS.has(name)
      ? ({ component: "rail", display: name } as VariantConfig)
      : undefined);
  if (requested) {
    const found = find(requested);
    if (found) return found;
    warnOnce(
      `${label}: unknown variant "${requested}", using default_variant "${template.default_variant}"`,
    );
  }
  const fallback = find(template.default_variant);
  if (!fallback)
    warnOnce(
      `${label}: default_variant "${template.default_variant}" is not defined, section skipped`,
    );
  return fallback;
}

type Resolved = { section: Record<string, unknown> } | { error: string } | { skip: true };

/**
 * Turns one section (from content.json or, later, an API) into a concrete section: finds its
 * variant in the template, takes the variant's options, and for a `playlist` fills the items from
 * `playlists[contentId]`. Pure, so it can run on sections that arrive at runtime too.
 */
export function resolveSection(
  section: ContentConfig["sections"][number],
  template: TemplateConfig,
  playlists: ContentConfig["playlists"],
): Resolved {
  const label = `section "${section.id}"`;
  const variant = pickVariant(template, section.custom?.variant, label);
  if (section.type !== "playlist") {
    // A concrete section keeps its own component; a variant only adds options to a matching one.
    if (!section.custom?.variant) return { section };
    if (!variant) return { section };
    if (variant.component !== section.type) {
      warnOnce(
        `${label}: variant "${section.custom.variant}" draws a "${variant.component}", not a "${section.type}"; ignored`,
      );
      return { section };
    }
    return { section: applyVariant(section, variant) };
  }
  if (!variant) return { skip: true };
  if (!PLAYLIST_COMPONENT_SET.has(variant.component)) {
    return {
      error: `${label}: variant draws a "${variant.component}", which cannot show a playlist`,
    };
  }
  if (section.source === "provider") {
    if (variant.component !== "rail") {
      return {
        error: `${label}: a provider playlist is drawn as a "rail", not a "${variant.component}"`,
      };
    }
    const live = {
      id: section.id,
      title: section.title,
      subtitle: section.subtitle,
      type: "provider-playlist",
      contentId: section.contentId,
    };
    return { section: applyVariant(live, variant) };
  }
  const items = playlists[section.contentId];
  if (!items) return { error: `${label}: no playlist "${section.contentId}" in content.json` };
  // The playlist becomes a concrete section: the variant's component, with the playlist's items.
  const concrete = {
    id: section.id,
    title: section.title,
    subtitle: section.subtitle,
    type: variant.component,
    ...(variant.component === "hero" ? { slides: items } : { items }),
  };
  return { section: applyVariant(concrete, variant) };
}

/** Copies a variant's options onto a section (never the component name or content fields). */
function applyVariant(section: Record<string, unknown>, variant: VariantConfig) {
  const { component, enabled, feature, ...options } = variant;
  const out: Record<string, unknown> = { ...section };
  if (enabled !== undefined) out.enabled = enabled;
  if (feature !== undefined) out.feature = feature;
  if (component === "hero") out.heroOptions = options;
  else
    Object.assign(
      out,
      Object.fromEntries(Object.entries(options).filter(([, v]) => v !== undefined)),
    );
  return out;
}

/**
 * Merges content.json and template.json into the one `client` object the app reads. Content and
 * template only meet here: the same content works with any template, and the other way round.
 * Returns issues for sections that do not line up (a template entry without content, and so on).
 */
export function composeClient(
  content: ContentConfig,
  template: TemplateConfig,
): { client: unknown; issues: Issue[] } {
  const issues: Issue[] = [];
  const byId = new Map<string, number>();
  content.sections.forEach((section, i) => {
    if (byId.has(section.id)) {
      issues.push({
        path: ["content", "sections", i, "id"],
        message: `duplicate id "${section.id}"`,
      });
    }
    byId.set(section.id, i);
  });

  // Per-section overrides from the template: listed sections come first, in template order. Every
  // other content section follows in content order, so an API can add sections the template has
  // never heard of and they still render.
  const overrides = new Map<string, TemplateConfig["sections"][number]>();
  const listed: string[] = [];
  template.sections.forEach((entry, i) => {
    const at = byId.get(entry.id);
    if (at === undefined) {
      issues.push({
        path: ["template", "sections", i, "id"],
        message: `no section with id "${entry.id}" in content.json`,
      });
      return;
    }
    if (overrides.has(entry.id)) {
      issues.push({
        path: ["template", "sections", i, "id"],
        message: `"${entry.id}" is listed twice`,
      });
      return;
    }
    if (content.sections[at]?.type !== entry.type) {
      issues.push({
        path: ["template", "sections", i, "type"],
        message: `"${entry.id}" is a "${content.sections[at]?.type}" in content.json, not "${entry.type}"`,
      });
      return;
    }
    overrides.set(entry.id, entry);
    listed.push(entry.id);
  });
  const ordered = [
    ...listed.map((id) => content.sections[byId.get(id) as number]),
    ...content.sections.filter((s) => !overrides.has(s.id)),
  ];

  const sections = ordered.flatMap((section, k) => {
    if (!section) return [];
    const resolved = resolveSection(section, template, content.playlists);
    if ("error" in resolved) {
      issues.push({
        path: ["content", "sections", byId.get(section.id) ?? k],
        message: resolved.error,
      });
      return [];
    }
    if ("skip" in resolved) return [];
    const entry = overrides.get(section.id);
    // Presentation only: the id and type already come from the content.
    const defined = entry
      ? Object.fromEntries(
          Object.entries(entry).filter(
            ([key, v]) => key !== "id" && key !== "type" && v !== undefined,
          ),
        )
      : {};
    const out: Record<string, unknown> = { ...resolved.section, ...defined };
    // A hero with no variant options draws with the slider defaults.
    if (out.type === "hero" && !out.heroOptions) out.heroOptions = heroOptionsSchema.parse({});
    return [out];
  });

  const { components: c } = template;
  const { variant: heroLook, visible: heroVisible, ...heroOptions } = c.hero_section;
  const client = {
    id: content.id,
    brand: content.brand,
    user: content.user,
    legal: content.legal,
    seo: content.seo,
    series: content.series,
    epg: content.epg,
    footer: content.footer,
    motionThumbnails: content.motionThumbnails,
    ui: {
      header: c.header.variant,
      card: c.cards.variant,
      rail: c.rail.variant,
      heading: c.heading.variant,
      top10: c.top10.variant,
      footer: c.footer.variant,
      hero: heroLook,
      background: c.background.variant,
      buttonRadius: c.buttons.radius,
    },
    visibility: { header: c.header.visible, hero: heroVisible, footer: c.footer.visible },
    hero: { ...heroOptions, ...content.hero },
    apiHome: content.apiHome,
    heroPlaylist: content.heroPlaylist,
    sections,
    details: template.details_page,
    player: template.player_page,
    auth: template.auth,
    settings: template.settings,
  };
  return { client, issues };
}

/**
 * One client folder as read from disk. `content` and `template` are merged into `client`; the
 * parsed config has the same shape as before the split.
 */
export const clientConfigSchema = z
  .object({
    content: contentSchema,
    template: templateSchema,
    features: featuresSchema,
    providers: providersSchema,
    theme: themeSchema,
    navigation: navigationSchema,
  })
  .transform(({ content, template, ...rest }, ctx) => {
    const { client, issues } = composeClient(content, template);
    for (const issue of issues) ctx.addIssue({ code: "custom", ...issue });
    const parsed = clientSchema.safeParse(client);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        ctx.addIssue({ code: "custom", path: ["client", ...issue.path], message: issue.message });
      }
      return z.NEVER;
    }
    return { client: parsed.data, ...rest };
  });

export type ClientConfig = z.infer<typeof clientConfigSchema>;
