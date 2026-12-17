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
