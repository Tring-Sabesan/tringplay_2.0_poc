import type { ClientConfig, SectionConfig } from "@tringplay/schemas";

/** Visible sections: enabled, feature-gated, sorted by `order`. */
export function getVisibleSections({ client, features }: ClientConfig): SectionConfig[] {
  return client.sections
    .filter((s) => s.enabled && (!s.feature || features[s.feature] === true))
    .map((section, index) => ({ section, index }))
    .sort((a, b) => (a.section.order ?? 1000 + a.index) - (b.section.order ?? 1000 + b.index))
    .map(({ section }) => section);
}
