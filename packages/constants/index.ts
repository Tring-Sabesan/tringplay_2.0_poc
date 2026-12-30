export const DEFAULT_CLIENT_ID = "app-config";

/** Shown on any card (thumbnail) that has no image of its own. Lives in apps/web/public. */
export const PLACEHOLDER_IMAGE = "/placeholder-card.svg";

/** What a collection section can hold: a series (links to its hub) or any content kind. */
export const COLLECTION_ITEM_TYPES = ["series", "video", "live", "podcast"] as const;
export type CollectionItemType = (typeof COLLECTION_ITEM_TYPES)[number];

/** The small tag a collection card wears so its type is clear in a mixed rail. */
export const COLLECTION_TYPE_LABEL: Record<CollectionItemType, string> = {
  series: "Series",
  video: "Video",
  live: "Live",
  podcast: "Podcast",
};

/** The three content flows that have a details page: /details/<kind>/<slug>. */
/**
 * Pages that are private, account-bound or transactional: never indexed, never in the sitemap
 * (`seo` module). A path matches itself and everything below it (`/watch` covers `/watch/video/x`).
 */
export const PRIVATE_PATHS = [
  "/login",
  "/register",
  "/forgot-password",
  "/settings",
  "/profile",
  "/purchases",
  "/subscriptions",
  "/search",
  "/watch",
] as const;

export const CONTENT_KINDS = ["video", "live", "podcast"] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

/** Blocks a details page is built from (client.json `details.<kind>.blocks`). */
export const DETAIL_BLOCKS = [
  "banner",
  "poster",
  "info",
  "watch",
  "actions",
  "description",
  "facts",
  "related",
  "epg",
] as const;
export type DetailBlockType = (typeof DETAIL_BLOCKS)[number];

/**
 * Look of each shared component, `client.json` `ui.<component>`. There is one template: every
 * component renders in every client and a keyword picks its look, like `hero.layout` does for the
 * hero. Keywords reach the CSS as `data-ui-<component>` on <html> and `<component>-<keyword>:`
 * Tailwind variants (globals.css); the first keyword of each list is the default look.
 *  - header: `classic` | `tabs` (bold tabs, blue underline) | `pills` (rounded pill tabs)
 *  - card: `classic` | `play` (bottom shade + play button on hover, no border) | `glass` (lift + centred glass play) | `soft` (big radius, soft shadow, bobbing lift, sun-coloured play) | `tile` (listing pages draw rounded image tiles with the title over the art) | `chunky` (a rounded panel with a raised bottom edge around the poster, a round play button always on it, bold heading-font title)
 *  - rail: `classic` | `edge` (hover arrows on the edges, tight) | `roomy` (extra space for lift)
 *  - heading: `classic` | `inline` (section title with its "See all" link beside it)
 *  - top10: `overlay` (big number on the poster) | `tag` (rank tag)
 *  - footer: `classic` | `filled`
 *  - hero: `classic` | `playful` (gradient tint, rounded bottom corners, bouncy buttons; layout is `hero.layout`)
 *  - background: `classic` (flat) | `aurora` (soft colour glows from the theme colours)
 */
export const UI_STYLES = {
  header: ["classic", "tabs", "pills", "bold", "floating"],
  card: ["classic", "play", "glass", "soft", "panel", "tile", "chunky"],
  rail: ["classic", "edge", "roomy"],
  heading: ["classic", "inline"],
  top10: ["overlay", "tag"],
  footer: ["classic", "filled", "giant"],
  hero: ["classic", "playful"],
  background: ["classic", "aurora"],
} as const;
export type UiComponent = keyof typeof UI_STYLES;

/**
 * Corner radius shared by every button (template.json `components.buttons.radius`, default `soft`).
 * `globals.css` maps each keyword to a value for `.tp-btn` elements.
 */
export const BUTTON_RADII = ["square", "soft", "rounded", "pill"] as const;
export type ButtonRadius = (typeof BUTTON_RADII)[number];

/** Font families a theme can pick (client theme.json `fonts`). Loaded in the root layout. */
export const THEME_FONTS = ["jakarta", "nunito", "fredoka"] as const;
export type ThemeFont = (typeof THEME_FONTS)[number];

/**
 * `sidebar`: related content beside the main column on wide screens. `stacked`: one column.
 * `backdrop`: the content image is the page background behind the leading blocks (poster/banner
 * blocks are ignored); blocks from the first `facts`/`related` onward sit below it.
 * `cinematic`: a tall full-bleed hero holds info, buttons and description; facts follow, and
 * `related` becomes a horizontal rail of posters instead of a row list.
 * `split`: a blurred backdrop strip holds the image as a framed card beside the info, buttons and
 * description; facts and a related poster rail follow. Audio falls back to the `cinematic` look.
 */
export const DETAIL_LAYOUTS = [
  "sidebar",
  "stacked",
  "backdrop",
  "cinematic",
  "split",
  "editorial",
] as const;
/** Height of the `cinematic` details header (`details_page.<kind>.height`). */
export const DETAIL_HEIGHTS = ["default", "tall", "screen"] as const;
export type DetailHeight = (typeof DETAIL_HEIGHTS)[number];

export type DetailLayout = (typeof DETAIL_LAYOUTS)[number];

/** Components a home section can render (`hero` is the slider; the rest are rails and blocks). */
export const SECTION_COMPONENTS = [
  "hero",
  "channels",
  "rail",
  "top10",
  "collection",
  "schedule",
  "podcast-square",
  "ad",
  "topics",
] as const;

/** Components whose items can come from a playlist (an `items`/`slides` list), so a `playlist` section may pick them by variant. */
export const PLAYLIST_COMPONENTS = [
  "hero",
  "channels",
  "rail",
  "top10",
  "collection",
  "schedule",
  "podcast-square",
  "topics",
] as const;

/** Section kinds in content.json: every component, plus `playlist` (a section whose component is chosen by its `custom.variant`). */
export const SECTION_TYPES = [...SECTION_COMPONENTS, "playlist"] as const;

/** Blocks shown under the player on the watch page (client.json `player.blocks`). */
export const PLAYER_BLOCKS = ["info", "description", "related"] as const;
export type PlayerBlockType = (typeof PLAYER_BLOCKS)[number];

/** Feature key -> folder under packages/features. A feature missing from features.json is disabled. */
export const FEATURE_MODULES = {
  authentication: "authentication",
  subscriptions: "subscriptions",
  purchases: "purchases",
  advertising: "advertising",
  watchlist: "watchlist",
  search: "search",
  continueWatching: "continue-watching",
  recommendations: "recommendations",
  notifications: "notifications",
  shorts: "shorts",
} as const;
export type FeatureKey = keyof typeof FEATURE_MODULES;
export const FEATURE_KEYS = Object.keys(FEATURE_MODULES) as [FeatureKey, ...FeatureKey[]];

/** Provider category -> allowed provider types. Adapters live in packages/providers/<category>/<type>. */
export const PROVIDER_TYPES = {
  media: ["jwplayer", "mediacms", "peertube", "streamamg", "custom"],
  authentication: ["inplayer", "cleeng", "custom"],
  subscription: ["cleeng", "inplayer", "custom"],
  payment: ["cleeng", "inplayer", "custom"],
} as const;
export type ProviderCategory = keyof typeof PROVIDER_TYPES;
export const PROVIDER_CATEGORIES = Object.keys(PROVIDER_TYPES) as ProviderCategory[];

/** Sign-in methods a client can offer (client.json `auth.methods`). `password` = email + password forms. */
export const AUTH_METHODS = ["password", "google"] as const;
export type AuthMethod = (typeof AUTH_METHODS)[number];

/** Sections the settings page can show (client.json `settings.sections`). */
export const SETTINGS_SECTIONS = ["playback", "display", "account"] as const;
export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

export const VIDEO_QUALITIES = ["auto", "data-saver", "high"] as const;
export type VideoQuality = (typeof VIDEO_QUALITIES)[number];

/** TanStack Query keys for server/provider data. */
export const QUERY_KEYS = {
  currentUser: ["auth", "current-user"],
  playback: (kind: ContentKind, id: string) => ["playback", kind, id],
  playlist: (id: string) => ["playlist", id],
  appConfig: ["app-config"],
  media: (id: string) => ["media", id],
} as const;

/** Promo placements on the home page (a section of `type: "ad"`). banner: full-width image; card: image beside text. */
export const AD_LAYOUTS = ["banner", "card"] as const;
export type AdLayout = (typeof AD_LAYOUTS)[number];

/** Height presets for a promo, from a slim strip to a tall feature. */
/** `image`: the promo's picture with text over it. `solid`: a block of the primary colour with big type and a button. */
export const AD_TONES = ["image", "solid"] as const;
export type AdTone = (typeof AD_TONES)[number];

/**
 * How a section kind draws itself (template.json `sections[].display` or a variant's `display`).
 * `default` is the plain rail / card row. `mosaic` (rail): one big tile beside four small ones. `headlines` (rail): a lead story beside a list of four.
 * `list` (top10): a two-column ranked list with a trend. `wave` (podcast-square): audio cards
 * with a waveform. A value that does not belong to the section's kind draws the default.
 */
export const SECTION_DISPLAYS = [
  "default",
  "mosaic",
  "list",
  "wave",
  "portrait",
  "headlines",
] as const;
export type SectionDisplay = (typeof SECTION_DISPLAYS)[number];

export const AD_SIZES = ["sm", "md", "lg"] as const;
export type AdSize = (typeof AD_SIZES)[number];
