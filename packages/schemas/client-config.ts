import {
  AD_LAYOUTS,
  AD_SIZES,
  AD_TONES,
  AUTH_METHODS,
  COLLECTION_ITEM_TYPES,
  CONTENT_KINDS,
  DETAIL_BLOCKS,
  DETAIL_HEIGHTS,
  DETAIL_LAYOUTS,
  FEATURE_KEYS,
  PLAYER_BLOCKS,
  PLAYLIST_COMPONENTS,
  SECTION_COMPONENTS,
  SECTION_DISPLAYS,
  SECTION_TYPES,
  PROVIDER_TYPES,
  SETTINGS_SECTIONS,
  THEME_FONTS,
  BUTTON_RADII,
  UI_STYLES,
} from "@tringplay/constants";
import { z } from "zod";

const badgeSchema = z.enum(["breaking", "developing"]);

export const HERO_LAYOUTS = [
  "cinematic",
  "fade-left",
  "thumbnails",
  "peek",
  "editorial",
  "tilt",
] as const;
export const HERO_TRANSITIONS = ["fade", "slide"] as const;
export const HERO_HEIGHTS = ["sm", "md", "lg", "screen"] as const;
export const HERO_ALIGNS = ["left", "center"] as const;
export const HERO_INDICATORS = ["bars", "dots", "none"] as const;

const imageSchema = z.union([z.string().regex(/^\/(?!\/)/), z.url({ protocol: /^https$/ })]);

const heroSlideSchema = z.object({
  /** Optional per-slide background. Falls back to `hero.image`. */
  image: imageSchema.optional(),
  /** CSS object-position for the image, e.g. "50% 30%". Defaults to centered. */
  imagePosition: z
    .string()
    .regex(/^\d{1,3}% \d{1,3}%$/)
    .optional(),
  live: z.boolean(),
  channel: z.string(),
  title: z.string(),
  category: z.string(),
  time: z.string(),
  summary: z.string(),
  primary: z.string(),
  /** Where the primary CTA links. Without it the CTA is a plain button. */
  href: z.string().startsWith("/").optional(),
  secondary: z.string(),
});

/** One part of the hero text that can be hidden (template `hero_section.elements`). Shown by default. */
const heroElementSchema = z.object({ visible: z.boolean().default(true) });

/** How the hero looks and behaves: everything except the slides themselves. */
export const heroOptionsSchema = z.object({
  /** cinematic: full-bleed image, text over a gradient. fade-left: image fades in from the right, text bottom-left, tall edge arrows, dot indicators. thumbnails: full-bleed image, text bottom-left, poster thumbnails of the slides bottom-right. peek: the current artwork shown whole in a rounded card with no overlay, neighbours peeking at the sides, text centred below; height follows the content. */
  layout: z.enum(HERO_LAYOUTS).default("cinematic"),
  /** fade: cross-fade with a slow zoom. slide: slides move in horizontally. */
  transition: z.enum(HERO_TRANSITIONS).default("fade"),
  /** Hero height: sm 360px, md 540px, lg 640px, screen = the rest of the viewport. */
  height: z.enum(HERO_HEIGHTS).default("md"),
  /** Text alignment over the image. */
  align: z.enum(HERO_ALIGNS).default("left"),
  /** Advance by itself. Visitors can still turn hero autoplay off in Settings. */
  autoplay: z.boolean().default(true),
  /** Time each slide stays, in milliseconds. */
  autoplayMs: z.number().int().min(1000).default(7000),
  /** Wrap from the last slide to the first. Off: stops at the ends. */
  loop: z.boolean().default(true),
  /** Pause while the pointer is over the hero. Keyboard focus always pauses it. */
  pauseOnHover: z.boolean().default(true),
  /** Previous/next buttons. */
  arrows: z.boolean().default(true),
  /** bars: progress bars that fill. dots: small dots. none: no indicator. */
  indicators: z.enum(HERO_INDICATORS).default("bars"),
  /** Which parts of the slide text show. All visible by default. */
  elements: z
    .object({
      /** The channel line above the title (with the live badge). */
      eyebrow: heroElementSchema.prefault({}),
      title: heroElementSchema.prefault({}),
      /** The "category · time" line. */
      category: heroElementSchema.prefault({}),
      description: heroElementSchema.prefault({}),
      primaryButton: heroElementSchema.prefault({}),
      secondaryButton: heroElementSchema.prefault({}),
    })
    .prefault({}),
});

/** What the hero shows: the optional background image and the slides. */
export const heroContentSchema = z.object({
  /** Optional background image: a path under apps/web/public (e.g. /clients/<id>/hero.jpg) or an https URL whose host is allowed in next.config.ts. */
  image: z.union([z.string().regex(/^\/(?!\/)/), z.url({ protocol: /^https$/ })]).optional(),
  slides: z.array(heroSlideSchema).min(1),
});

export const heroSchema = heroOptionsSchema.extend(heroContentSchema.shape);

/** Marks a title as locked (paywall) and, optionally, what it costs to buy on its own. UX only: the provider decides who may play. */
const lockFields = {
  locked: z.boolean().optional(),
  price: z.object({ amount: z.number().positive(), currency: z.string().length(3) }).optional(),
};

const storySchema = z.object({
  ...lockFields,
  image: imageSchema.optional(),
  description: z.string().optional(),
  badge: badgeSchema.optional(),
  category: z.string(),
  time: z.string(),
  title: z.string(),
  duration: z.string().optional(),
  /** A short tag some looks show on the title (e.g. the featured tile of a mosaic: "Pick of the week"). */
  label: z.string().optional(),
});

export const legalDocSchema = z.object({
  title: z.string(),
  /** Shown as "Last updated <value>". */
  updated: z.string(),
  intro: z.string().optional(),
  sections: z
    .array(z.object({ heading: z.string(), paragraphs: z.array(z.string()).min(1) }))
    .min(1),
});

/** What a section says: its identity and text. How it is shown lives in the template (`sections`). */
const baseSection = {
  /** Links this content to its entry in template.json `sections`. Unique per client. */
  id: z.string().min(1),
  title: z.string(),
  subtitle: z.string().optional(),
  /** Chooses how the section is rendered: a name in template.json `variants`. Unknown or missing = the template's `default_variant` (playlists) or the section's own type. */
  custom: z.object({ variant: z.string().optional() }).optional(),
};

/** How a section is shown, for every type. */
const sectionPresentation = {
  /** Defaults to true. A disabled section is not rendered. */
  enabled: z.boolean().default(true),
  /** Ascending sort order. Sections without one keep their template order, after ordered ones. */
  order: z.number().optional(),
  /** Only rendered when this feature is enabled in features.json. */
  feature: z.enum(FEATURE_KEYS).optional(),
};

const adPresentation = {
  layout: z.enum(AD_LAYOUTS).default("banner"),
  /** Height preset. */
  size: z.enum(AD_SIZES).default("md"),
  /** Optional fixed shape from the `sm` breakpoint up, e.g. "21/9". Overrides the size's height there. */
  aspectRatio: z
    .string()
    .regex(/^\d{1,2}(\.\d+)?\/\d{1,2}(\.\d+)?$/)
    .optional(),
  /** Which side the image sits on in the `card` layout (from the `sm` breakpoint up). */
  imageSide: z.enum(["left", "right"]).default("left"),
  /** `solid` draws a block of the primary colour instead of the picture. */
  tone: z.enum(AD_TONES).default("image"),
};

/** The slider as a home section: slides here, its options come from the template variant. */
const heroSectionContent = z.object({
  ...baseSection,
  type: z.literal("hero"),
  ...heroContentSchema.shape,
});

/**
 * A rail whose items come from the client's media provider at runtime (`getPlaylist(contentId)`),
 * made from a `playlist` section with `source: "provider"`. Drawn by the browser, so the list is fresh.
 */
const providerPlaylistContent = z.object({
  ...baseSection,
  type: z.literal("provider-playlist"),
  contentId: z.string().min(1),
});

/** A section a renderer can draw: one per component. */
export const sectionBodySchema = z.discriminatedUnion("type", [
  heroSectionContent,
  providerPlaylistContent,
  z.object({
    ...baseSection,
    type: z.literal("channels"),
    live: z.boolean().optional(),
    items: z.array(
      z.object({
        image: imageSchema.optional(),
        description: z.string().optional(),
        code: z.string(),
        name: z.string(),
        show: z.string(),
        slot: z.string(),
        watching: z.string(),
        progress: z.number().min(0).max(1),
      }),
    ),
  }),
  z.object({ ...baseSection, type: z.literal("rail"), items: z.array(storySchema) }),
  /** A ranked rail ("Top 10 today"): up to ten references, shown in order with a large rank number. */
  z.object({
    ...baseSection,
    type: z.literal("top10"),
    items: z
      .array(
        z.object({
          type: z.enum(COLLECTION_ITEM_TYPES),
          title: z.string(),
          /** Rank change shown by the `list` display: "+3", "-2", "new" or "same". */
          trend: z.string().optional(),
        }),
      )
      .min(1)
      .max(10),
  }),
  /** A named group (e.g. "2026") mixing series hubs and content of any kind. Items reference existing content by `type` + `title`. */
  z.object({
    ...baseSection,
    type: z.literal("collection"),
    /** Short text under the title, over the banner. */
    description: z.string().optional(),
    /** Banner image (path under apps/web/public or an allowed https URL). Without one the banner is a plain gradient. */
    image: imageSchema.optional(),
    /** CSS object-position for the banner image, e.g. "50% 30%". */
    imagePosition: z
      .string()
      .regex(/^\d{1,3}% \d{1,3}%$/)
      .optional(),
    items: z.array(z.object({ type: z.enum(COLLECTION_ITEM_TYPES), title: z.string() })).min(1),
  }),
  z.object({
    ...baseSection,
    type: z.literal("schedule"),
    items: z.array(
      z.object({
        image: imageSchema.optional(),
        description: z.string().optional(),
        month: z.string(),
        day: z.string(),
        title: z.string(),
        when: z.string(),
      }),
    ),
  }),
  z.object({
    ...baseSection,
    type: z.literal("podcast-square"),
    items: z.array(
      z.object({
        ...lockFields,
        image: imageSchema.optional(),
        description: z.string().optional(),
        title: z.string(),
        show: z.string(),
        category: z.string(),
        episode: z.string(),
        duration: z.string(),
      }),
    ),
  }),
  z.object({
    // `title` is the promo's internal name and its accessible label. It is not shown on the page.
    ...baseSection,
    type: z.literal("ad"),
    image: imageSchema.optional(),
    imagePosition: z
      .string()
      .regex(/^\d{1,3}% \d{1,3}%$/)
      .optional(),
    /** Small disclosure tag on the promo. Defaults to "Ad". */
    sponsor: z.string().optional(),
    heading: z.string().optional(),
    body: z.string().optional(),
    /** Button label; the whole promo links to `href`. */
    cta: z.string().optional(),
    /** An in-app path or an https URL. External links open in a new tab. Without it the promo is not clickable. */
    href: imageSchema.optional(),
  }),
  z.object({
    ...baseSection,
    type: z.literal("topics"),
    items: z.array(z.object({ name: z.string(), sub: z.string() })),
  }),
]);

/**
 * A section as an API (or content.json) lists it: a title, a `contentId` naming the playlist that
 * holds its items, and `custom.variant` naming the template variant that decides what draws it.
 * The renderer never needs to know the section's name, count or order.
 */
export const playlistSectionSchema = z.object({
  ...baseSection,
  type: z.literal("playlist"),
  contentId: z.string().min(1),
  /** `content` (default): items are `content.json` `playlists[contentId]`. `provider`: the media provider's own playlist id, fetched in the browser (a rail). */
  source: z.enum(["content", "provider"]).default("content"),
});

export const sectionContentSchema = z.discriminatedUnion("type", [
  ...sectionBodySchema.options,
  playlistSectionSchema,
]);

/** The composed section: a concrete component's content merged with its template options (see `composeClient`). */
export const sectionSchema = z.intersection(
  sectionBodySchema,
  z.object({
    ...sectionPresentation,
    ...adPresentation,
    /** How the section kind draws itself (see SECTION_DISPLAYS). From the template. */
    display: z.enum(SECTION_DISPLAYS).default("default"),
    /** Slider options when the section is a hero (from the template variant). */
    heroOptions: heroOptionsSchema.optional(),
  }),
);

/** A section's entry in template.json: which content it shows (`id`) and how. Ad-only options apply to `type: "ad"`. */
export const sectionTemplateSchema = z.object({
  id: z.string().min(1),
  type: z.enum(SECTION_TYPES),
  ...sectionPresentation,
  layout: adPresentation.layout.optional(),
  size: adPresentation.size.optional(),
  aspectRatio: adPresentation.aspectRatio,
  imageSide: adPresentation.imageSide.optional(),
  tone: adPresentation.tone.optional(),
  display: z.enum(SECTION_DISPLAYS).optional(),
});

const variantBase = {
  /** Hide every section that uses this variant. */
  enabled: z.boolean().optional(),
  /** Only render sections of this variant when this feature is on. */
  feature: z.enum(FEATURE_KEYS).optional(),
};

/**
 * A named way to draw a section (template.json `variants`). `component` picks the code that draws
 * it; the other fields are that component's options. Sections choose one by `custom.variant`, so a
 * new variant is JSON only.
 */
export const variantSchema = z.discriminatedUnion("component", [
  heroOptionsSchema.extend({ ...variantBase, component: z.literal("hero") }),
  z.object({
    ...variantBase,
    component: z.literal("ad"),
    layout: adPresentation.layout.optional(),
    size: adPresentation.size.optional(),
    aspectRatio: adPresentation.aspectRatio,
    imageSide: adPresentation.imageSide.optional(),
    tone: adPresentation.tone.optional(),
  }),
  z.object({
    ...variantBase,
    display: z.enum(SECTION_DISPLAYS).optional(),
    component: z.enum(
      SECTION_COMPONENTS.filter((c) => c !== "hero" && c !== "ad") as [
        Exclude<(typeof SECTION_COMPONENTS)[number], "hero" | "ad">,
        ...Exclude<(typeof SECTION_COMPONENTS)[number], "hero" | "ad">[],
      ],
    ),
  }),
]);

export type VariantConfig = z.infer<typeof variantSchema>;
export const PLAYLIST_COMPONENT_SET: ReadonlySet<string> = new Set(PLAYLIST_COMPONENTS);

const blockFields = {
  /** Defaults to true. A disabled block is not rendered. */
  enabled: z.boolean().default(true),
  /** Ascending sort order. Blocks without one keep their file order, after ordered blocks. */
  order: z.number().optional(),
  /** Only shown when this key is enabled in features.json. */
  feature: z.enum(FEATURE_KEYS).optional(),
};

const detailBlockSchema = z.object({ type: z.enum(DETAIL_BLOCKS), ...blockFields });
const playerBlockSchema = z.object({ type: z.enum(PLAYER_BLOCKS), ...blockFields });

/** Watch page (/watch/<kind>/<slug>): a full-screen player; blocks (none by default) can be added under it. */
export const playerSchema = z.object({
  /** Start playing when the page opens. Browsers may still block sound until the viewer interacts. */
  autoplay: z.boolean().default(false),
  backLabel: z.string().default("Back to details"),
  blocks: z.array(playerBlockSchema).default([]),
  /** Heading of the `related` block. Defaults per kind. */
  relatedTitle: z.string().optional(),
});

/** What a media provider returns to start playback (validated in adapters). */
export const playbackSourceSchema = z.object({
  url: z.string().min(1),
  type: z.enum(["video", "audio"]),
  mimeType: z.string().optional(),
  live: z.boolean().optional(),
});

/** `banner` is opt-in: it is an alternative to `poster`. */
const DEFAULT_DETAIL_BLOCKS = (
  ["poster", "info", "watch", "actions", "description", "facts", "related"] as const
).map((type) => ({ type, enabled: true as const }));

const detailsKindSchema = z.object({
  layout: z.enum(DETAIL_LAYOUTS).default("sidebar"),
  /** Height of the `cinematic` header: default 480px, tall 640px, screen = the rest of the viewport. */
  height: z.enum(DETAIL_HEIGHTS).default("default"),
  blocks: z.array(detailBlockSchema).min(1).default(DEFAULT_DETAIL_BLOCKS),
  /** Heading of the `related` block. Defaults per kind. */
  relatedTitle: z.string().optional(),
});

const DEFAULT_DETAILS_KIND = {
  layout: "sidebar" as const,
  height: "default" as const,
  blocks: DEFAULT_DETAIL_BLOCKS,
};

/** Details pages (/details/<kind>/<slug>): layout and blocks per content kind. Everything has a default. */
export const detailsSchema = z.object({
  back: z
    .object({ label: z.string(), href: z.string().startsWith("/") })
    .default({ label: "Back to home", href: "/home" }),
  video: detailsKindSchema.default(DEFAULT_DETAILS_KIND),
  live: detailsKindSchema.default(DEFAULT_DETAILS_KIND),
  podcast: detailsKindSchema.default(DEFAULT_DETAILS_KIND),
});

const episodeSchema = z.object({
  title: z.string(),
  duration: z.string(),
  description: z.string().optional(),
  image: z.string().optional(),
});

const seasonSchema = z.object({
  title: z.string(),
  episodes: z.array(episodeSchema).min(1),
});

const seriesItemSchema = z.object({
  title: z.string(),
  image: z.string().optional(),
  /** CSS object-position of the hub banner, e.g. "50% 0%" to keep the top of the picture. Default "50% 15%". */
  imagePosition: z
    .string()
    .regex(/^\d{1,3}% \d{1,3}%$/)
    .optional(),
  description: z.string().optional(),
  category: z.string().optional(),
  year: z.string().optional(),
  seasons: z.array(seasonSchema).min(1),
});

/** Series catalog: /series lists these, /series/<slug> is the hub for one (seasons + episodes). Empty = no series pages. */
export const seriesSchema = z.object({
  title: z.string().default("Series"),
  subtitle: z.string().optional(),
  items: z.array(seriesItemSchema).default([]),
});

const epgTimeSchema = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$|^24:00$/, "use HH:MM (24h)");
const epgMinutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

const epgProgramSchema = z
  .object({
    title: z.string(),
    /** Local time of day, "HH:MM" (24h). */
    start: epgTimeSchema,
    /** Local time of day; "24:00" is midnight at the end of the day. */
    end: epgTimeSchema,
    category: z.string().optional(),
    description: z.string().optional(),
    /** Card thumbnail. Defaults to the image of the catalog title with the same name. */
    image: imageSchema.optional(),
  })
  .refine((p) => epgMinutes(p.end) > epgMinutes(p.start), { message: "end must be after start" });

/** TV guide (/epg): one row per channel, programs placed on a 24h timeline in the viewer's local time. Empty = no guide page. */
export const epgSchema = z.object({
  title: z.string().default("TV Guide"),
  subtitle: z.string().optional(),
  channels: z
    .array(
      z.object({
        code: z.string(),
        name: z.string(),
        programs: z.array(epgProgramSchema).min(1),
      }),
    )
    .default([]),
});

export const brandSchema = z.object({
  name: z.string(),
  tagline: z.string(),
  /** Header logo under apps/web/public (e.g. /clients/<id>/logo.svg). Without one, the header shows the default mark + name. */
  logo: z.string().startsWith("/").optional(),
});

const absoluteOrRootPath = z.union([z.string().regex(/^\/(?!\/)/), z.url({ protocol: /^https$/ })]);

/**
 * content.json `seo`: everything search engines and link previews see, per client. All optional:
 * without it a page uses the brand name and tagline. Nothing here is code, so a new client or
 * domain is JSON only (see the `seo` module in core).
 */
export const seoSchema = z.object({
  /** Canonical origin of this client's site, e.g. "https://watch.example.com" (no path). Falls back to NEXT_PUBLIC_SITE_URL. */
  siteUrl: z.url({ protocol: /^https?$/ }).optional(),
  /** `%s` is the page title. Default: "%s | <brand name>". */
  titleTemplate: z
    .string()
    .refine((v) => v.includes("%s"), "must contain %s")
    .optional(),
  /** Title of the home page. Default: "<brand name>: <tagline>". */
  homeTitle: z.string().optional(),
  /** Fallback description. Default: the brand tagline. */
  description: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  /** schema.org type of a `video` title in structured data: `Movie` for a film catalog, `VideoObject` for clips and news. Episodes are always `TVEpisode`. */
  videoType: z.enum(["VideoObject", "Movie"]).default("VideoObject"),
  /** Fallback share image (a path under apps/web/public or an https URL). Titles use their own artwork first. */
  image: absoluteOrRootPath.optional(),
  /** BCP 47 language for `<html lang>` and OpenGraph (default en / en_US). */
  language: z.string().default("en"),
  locale: z.string().default("en_US"),
  twitter: z
    .object({
      /** Handle of the brand, "@name". */
      site: z.string().optional(),
      creator: z.string().optional(),
      card: z.enum(["summary", "summary_large_image"]).default("summary_large_image"),
    })
    .prefault({}),
  /** schema.org Organization. `name` defaults to the brand name; `logo` to the brand logo. */
  organization: z
    .object({
      name: z.string().optional(),
      logo: absoluteOrRootPath.optional(),
      sameAs: z.array(z.url({ protocol: /^https?$/ })).default([]),
    })
    .prefault({}),
  /** Site-verification tokens (public by design). */
  verification: z
    .object({ google: z.string().optional(), bing: z.string().optional() })
    .prefault({}),
  /** Per-page overrides, keyed by path ("/home", "/series", "/top-stories"). */
  pages: z
    .record(
      z.string().startsWith("/"),
      z.object({
        title: z.string().optional(),
        description: z.string().optional(),
        image: absoluteOrRootPath.optional(),
        noindex: z.boolean().optional(),
      }),
    )
    .default({}),
  /** Extra paths to keep out of search results and the sitemap, on top of the built-in private pages. */
  noindex: z.array(z.string().startsWith("/")).default([]),
  /** Staging and development sites are never indexed. Set true to allow it (e.g. a pre-launch preview). */
  indexNonProduction: z.boolean().default(false),
});

export type SeoConfig = z.infer<typeof seoSchema>;

export const userSchema = z.object({ initials: z.string() });

export const footerSchema = z.object({
  columns: z.array(
    z.object({
      title: z.string(),
      links: z.array(
        z.union([z.string(), z.object({ label: z.string(), href: z.string().startsWith("/") })]),
      ),
    }),
  ),
});

export const legalSchema = z
  .object({ privacy: legalDocSchema.optional(), terms: legalDocSchema.optional() })
  .default({});

/** Look of each shared component, picked by keyword (see UI_STYLES). Omit for the classic look. */
export const uiSchema = z
  .object({
    header: z.enum(UI_STYLES.header).default("classic"),
    card: z.enum(UI_STYLES.card).default("classic"),
    rail: z.enum(UI_STYLES.rail).default("classic"),
    heading: z.enum(UI_STYLES.heading).default("classic"),
    top10: z.enum(UI_STYLES.top10).default("overlay"),
    footer: z.enum(UI_STYLES.footer).default("classic"),
    hero: z.enum(UI_STYLES.hero).default("classic"),
    background: z.enum(UI_STYLES.background).default("classic"),
    /** One corner radius for every button, set in template.json `components.buttons.radius`. */
    buttonRadius: z.enum(BUTTON_RADII).default("soft"),
  })
  .prefault({});

/** Only used when the `authentication` feature is enabled. Defaults to email + password. */
export const authSchema = z
  .object({ methods: z.array(z.enum(AUTH_METHODS)).min(1) })
  .default({ methods: ["password"] });

/** Which sections the settings page shows, in order. Defaults to all of them. */
export const settingsSchema = z
  .object({ sections: z.array(z.enum(SETTINGS_SECTIONS)).min(1) })
  .default({ sections: [...SETTINGS_SECTIONS] });

/** Page parts the template can switch off as a whole. */
export const visibilitySchema = z
  .object({
    header: z.boolean().default(true),
    hero: z.boolean().default(true),
    footer: z.boolean().default(true),
  })
  .prefault({});

/**
 * The composed client: content.json merged with template.json by `composeClient`. Everything the
 * app reads at runtime (`config.client`) has this shape; it is not a file on disk.
 */
export const clientSchema = z.object({
  id: z.string(),
  brand: brandSchema,
  user: userSchema,
  ui: uiSchema,
  visibility: visibilitySchema,
  auth: authSchema,
  legal: legalSchema,
  seo: seoSchema.prefault({}),
  settings: settingsSchema,
  /** Details page layout and blocks per content kind. Omit to use the defaults. */
  details: detailsSchema.default({
    back: { label: "Back to home", href: "/home" },
    video: DEFAULT_DETAILS_KIND,
    live: DEFAULT_DETAILS_KIND,
    podcast: DEFAULT_DETAILS_KIND,
  }),
  /** Watch page options. Omit to use the defaults. */
  player: playerSchema.default({
    autoplay: false,
    backLabel: "Back to details",
    blocks: [],
  }),
  /**
   * Short looping clips (under apps/web/public, .mp4 or .webm) that play muted on a video card
   * while the pointer is over it. Each video gets one of them, always the same one. Empty = still
   * thumbnails only. Keep clips small (a few MB): they download only when a card is hovered.
   */
  motionThumbnails: z.array(z.string().regex(/^\/(?!\/).+\.(mp4|webm)$/)).default([]),
  epg: epgSchema.default({ title: "TV Guide", channels: [] }),
  /** Series listing and hubs. Omit for a client without series. */
  series: seriesSchema.default({ title: "Series", items: [] }),
  hero: heroSchema,
  /** The home page comes from the media provider's app config (API mode). */
  apiHome: z.boolean().optional(),
  /** Hero slides from the media provider's playlist (API mode only). */
  heroPlaylist: z
    .object({ contentId: z.string().min(1), limit: z.number().int().min(1).max(10).default(5) })
    .optional(),
  sections: z.array(sectionSchema),
  footer: footerSchema,
});

export const navItemSchema = z.object({
  id: z.string(),
  label: z.string(),
  href: z.string().startsWith("/"),
  /** Defaults to true. A disabled item is not rendered. */
  enabled: z.boolean().default(true),
  /** Ascending sort order. Items without one keep their file order, after ordered items. */
  order: z.number().optional(),
  /** Only shown when this key is enabled in features.json. */
  feature: z.enum(FEATURE_KEYS).optional(),
  /** What the page behind this link lists (when it has no page of its own): a content kind and/or a category word. Omit for everything. */
  content: z
    .object({ kind: z.enum(CONTENT_KINDS).optional(), category: z.string().optional() })
    .optional(),
});

export const navigationSchema = z.object({ items: z.array(navItemSchema).min(1) });

/** Known feature keys only (a typo fails validation). Missing keys mean disabled. */
export const featuresSchema = z.partialRecord(z.enum(FEATURE_KEYS), z.boolean());

/** One adapter type per provider category. Missing means the client does not use that category. */
export const providersSchema = z.strictObject({
  media: z.enum(PROVIDER_TYPES.media).optional(),
  authentication: z.enum(PROVIDER_TYPES.authentication).optional(),
  subscription: z.enum(PROVIDER_TYPES.subscription).optional(),
  payment: z.enum(PROVIDER_TYPES.payment).optional(),
});

const cssColor = z.string().regex(/^#[0-9a-fA-F]{3,8}$/, "Use a hex color");

export const THEME_COLOR_KEYS = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "secondary",
  "secondary-foreground",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "destructive",
  "destructive-foreground",
  "warning",
  "warning-foreground",
  "border",
  "ring",
  /** Extra palette, optional. Used by looks that want accent colours (e.g. the playful hero and aurora background). */
  "sky",
  "coral",
  "sun",
  "mint",
] as const;

export const themeSchema = z.object({
  colors: z.partialRecord(z.enum(THEME_COLOR_KEYS), cssColor),
  /** Fonts for body text and headings. Default: the app font. */
  fonts: z
    .object({
      body: z.enum(THEME_FONTS).default("jakarta"),
      heading: z.enum(THEME_FONTS).default("jakarta"),
    })
    .default({ body: "jakarta", heading: "jakarta" }),
  radius: z.string().regex(/^\d+(\.\d+)?(px|rem)$/),
});

export type LegalDoc = z.infer<typeof legalDocSchema>;
export type PlayerConfig = z.infer<typeof playerSchema>;
export type PlaybackSourceConfig = z.infer<typeof playbackSourceSchema>;
export type DetailBlockConfig = z.infer<typeof detailBlockSchema>;
export type DetailsKindConfig = z.infer<typeof detailsKindSchema>;
export type EpgConfig = z.infer<typeof epgSchema>;
export type SeriesConfig = z.infer<typeof seriesSchema>;
export type SeriesItemConfig = z.infer<typeof seriesItemSchema>;
export type HeroConfig = z.infer<typeof heroSchema>;
export type SectionConfig = z.infer<typeof sectionSchema>;
export type ProvidersConfig = z.infer<typeof providersSchema>;
export type ThemeConfig = z.infer<typeof themeSchema>;
export type NavItem = z.infer<typeof navItemSchema>;
export type SectionOf<T extends SectionConfig["type"]> = Extract<SectionConfig, { type: T }>;
