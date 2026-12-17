import { CLIENT_ID, clientRaw } from "@generated/registry";
import {
  clientConfigSchema,
  type ClientConfig,
  type NavItem,
  type ThemeConfig,
} from "@tringplay/schemas";

/** The client is fixed at build time: scripts/generate-registries.ts writes its config into @generated/registry. */
export function resolveClientId(): string {
  return CLIENT_ID;
}

export function loadClientConfig(): ClientConfig {
  return clientConfigSchema.parse(clientRaw);
}

/** Turns theme.json into CSS variables. Values are validated by `themeSchema`. */
export function buildThemeCss(theme: ThemeConfig): string {
  const colors = Object.entries(theme.colors).map(([key, value]) => `--${key}:${value};`);
  const font = (key: string) => `var(--font-${key}),system-ui,sans-serif`;
  const fonts = `--font-family-sans:${font(theme.fonts.body)};--font-family-heading:${font(theme.fonts.heading)};`;
  return `:root{${colors.join("")}--radius:${theme.radius};${fonts}}`;
}

/** Visible nav items: enabled, feature-gated, sorted by `order`. */
export function getNavItems({ navigation, features }: ClientConfig): NavItem[] {
  return navigation.items
    .filter((item) => item.enabled && (!item.feature || features[item.feature] === true))
    .map((item, index) => ({ item, index }))
    .sort((a, b) => (a.item.order ?? 1000 + a.index) - (b.item.order ?? 1000 + b.index))
    .map(({ item }) => item);
}
export * from "./content";
export * from "./sections";
export * from "./details";
export * from "./blocks";
export * from "./player";
export * from "./series";
export * from "./collection";
export * from "./epg";
