import type { ThemeFont } from "@tringplay/constants";

/** What a preview iframe renders. Every kind maps to one production component or composition. */
export type PreviewKind =
  | "header"
  | "card"
  | "rail"
  | "heading"
  | "top10"
  | "footer"
  | "hero-look"
  | "background"
  | "hero-layout"
  | "details"
  | "theme"
  | "client";

export type PreviewSpec = {
  /** `${kind}/${variant}`, also the iframe path. */
  id: string;
  kind: PreviewKind;
  variant: string;
  /** "Card – Glass" */
  title: string;
  /** The exact keyword as written in client.json, e.g. `ui.card = "glass"`. */
  keyword: string;
  description: string;
  /** Virtual desktop viewport width of the preview, in CSS px. */
  width: number;
  /** Virtual viewport height. For `auto` previews this is only the first guess. */
  height: number;
  /** The preview reports its own height (component-sized), otherwise the height is fixed. */
  auto: boolean;
  /** The preview has a theme of its own, so the global theme control does not apply. */
  lockTheme: boolean;
};

export type PreviewGroup = {
  id: string;
  title: string;
  blurb: string;
  /** Where the keyword lives, e.g. `client.json → ui.card`. */
  config: string;
  /** Columns when shown side by side (wide screens). */
  cols: 1 | 2 | 3;
  stackedByDefault: boolean;
  specs: PreviewSpec[];
  /** Keywords that were expected but do not exist in the code. Shown as unsupported. */
  unsupported: { title: string; keyword: string }[];
};

export type ShowcaseSettings = {
  /** A client id whose theme.json is applied. */
  theme: string;
  font: "theme" | ThemeFont;
  /** A CSS length, or "theme" to keep the theme's own radius. */
  radius: string;
};

export type ThemeOption = {
  id: string;
  label: string;
  brand: string;
  colors: Record<string, string>;
  fonts: { body: string; heading: string };
  radius: string;
};

export type ClientSummary = {
  id: string;
  name: string;
  tagline: string;
  themeLabel: string;
  ui: Record<string, string>;
  heroLayout: string;
  details: { video: string; live: string; podcast: string };
  colors: Record<string, string>;
  fonts: { body: string; heading: string };
  radius: string;
};

export type WidthPreset = "fluid" | "tablet" | "mobile";

export const PRESET_WIDTH: Record<Exclude<WidthPreset, "fluid">, number> = {
  tablet: 820,
  mobile: 390,
};

export const MESSAGE_SETTINGS = "showcase-settings";
export const MESSAGE_HEIGHT = "showcase-height";

/** One component the Studio visual builder placed on the home page. */
export type ComposeBlock = {
  id: string;
  /** A `SECTION_COMPONENTS` value. */
  component: string;
  /** Hero layout, section display, or ad style (`banner` | `card` | `solid`). */
  variant: string;
  title: string;
  visible: boolean;
  /** Keyword overrides for this block only (`data-ui-*` on its wrapper). */
  card?: string;
  rail?: string;
  heading?: string;
  top10?: string;
  /** Id of the content section (in the sample client's content.json) this component shows; unset picks one by order. */
  source?: string;
};

/**
 * What the visual builder sends to the compose preview (`/preview.html?kind=compose`) with postMessage.
 * The preview renders it with the real components and sample content from `content`.
 */
export type ComposeLayout = {
  /** The sample client whose posters, titles and sections fill the components. */
  content: string;
  /** Colours as theme.json names them, plus the radius (a CSS length). */
  colors: Record<string, string>;
  radius: string;
  page: "home" | "details";
  header: { look: string; logoText: string; nav: string[] };
  blocks: ComposeBlock[];
  footer: { visible: boolean; look: string };
  background: string;
  detailsLayout: string;
  selectedId?: string;
};

export const MESSAGE_COMPOSE = "tp-compose";
export const MESSAGE_COMPOSE_READY = "tp-compose-ready";
export const MESSAGE_COMPOSE_SELECT = "tp-compose-select";
