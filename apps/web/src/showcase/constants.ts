import { DETAIL_LAYOUTS, UI_STYLES, type UiComponent } from "@tringplay/constants";
import { HERO_LAYOUTS } from "@tringplay/schemas";

import type { PreviewGroup, PreviewKind, PreviewSpec } from "./types";

/** Preview kinds that switch one `ui` keyword. `hero-look` is the `ui.hero` styling, not the layout. */
export const UI_KIND: Partial<Record<PreviewKind, UiComponent>> = {
  header: "header",
  card: "card",
  rail: "rail",
  heading: "heading",
  top10: "top10",
  footer: "footer",
  "hero-look": "hero",
  background: "background",
};

/** The keywords the showcase brief expects. Anything missing from the code is shown as unsupported. */
const EXPECTED: Record<string, readonly string[]> = {
  header: ["classic", "tabs", "pills", "bold", "floating"],
  card: ["classic", "play", "glass", "soft", "panel", "tile", "chunky"],
  rail: ["classic", "edge", "roomy"],
  heading: ["classic", "inline"],
  top10: ["overlay", "tag"],
  footer: ["classic", "filled", "giant"],
  "hero-look": ["classic", "playful"],
  background: ["classic", "aurora"],
  "hero-layout": ["cinematic", "fade-left", "thumbnails", "peek", "editorial", "tilt"],
  details: ["sidebar", "stacked", "backdrop", "cinematic", "split", "editorial"],
};

const cap = (v: string) =>
  v.replace(/(^|-)(\w)/g, (_, d: string, c: string) => (d ? " " : "") + c.toUpperCase());

const DESCRIPTION: Record<string, string> = {
  "header:classic":
    "56px bar with a bottom border. Plain-text nav with a thin underline on the active item.",
  "header:tabs":
    "No border. Bolder labels and a thick primary underline on the active tab. Square search box.",
  "header:pills":
    "Bar fades from solid to translucent. Nav items are rounded pills, the active one filled.",
  "header:bold":
    "64px bar with a divider after the logo. Small uppercase, widely spaced labels. Active item in the primary colour.",
  "header:floating":
    "A rounded bar floating over the page with the nav centred. Search is an icon; the active item is a filled pill.",
  "card:classic": "Rounded poster with a slight zoom on hover.",
  "card:play":
    "Sharper corners. On hover a shade appears and a round primary play button rises in.",
  "card:glass":
    "On hover the poster grows with a deep shadow, dims, and shows a centred frosted play button.",
  "card:soft":
    "Very rounded with a soft shadow. On hover the poster lifts and a yellow play button pops in.",
  "card:chunky":
    "A rounded panel with a raised bottom edge around the poster. A round play button always sits on the art; the title is bold in the heading font. Hover lifts the card.",
  "card:tile":
    "Listing pages draw each title as a rounded image tile with the category and title over it, like the editorial home.",
  "card:panel":
    "The card sits in a bordered panel. On hover the border turns primary and a small play button slides in.",
  "rail:classic": "Normal gaps with round arrow buttons in the header.",
  "rail:edge":
    "No header arrows. Tall arrow buttons appear on the row edges while the rail is hovered.",
  "rail:roomy": "Wider gaps and padding so a hovering poster is never clipped.",
  "heading:classic": 'Title on the left, "See all" on the right.',
  "heading:inline": 'The title, "See all" and the arrows sit together on one line.',
  "top10:overlay": "A large rank number sits on the poster.",
  "top10:tag": 'A "Top 10 #n" tag hangs from the top of the poster.',
  "footer:classic": "Transparent footer with a top border.",
  "footer:filled": "A filled panel footer.",
  "footer:giant": "The logo very large, the links in one underlined row and one small line below.",
  "hero-look:classic": "Plain hero buttons and title.",
  "hero-look:playful":
    "Colour glows, rounded bottom corners, bouncy buttons and a title shadow. Shown on the thumbnails layout.",
  "background:classic": "Flat theme background.",
  "background:aurora": "Soft glows from the theme colours behind the whole page.",
  "hero-layout:cinematic":
    "Full-bleed image with a left-to-right gradient. Text top-left, controls bottom-right.",
  "hero-layout:fade-left":
    "Artwork fades in from the right. Text and dots centred on the left, tall edge arrows.",
  "hero-layout:thumbnails":
    "Full-bleed image, text bottom-left, slide thumbnails bottom-right that double as the picker.",
  "hero-layout:tilt":
    "A chunky rounded panel in the secondary colour: text on the left, the artwork as a tilted card on the right, with a coral dot and a quarter circle.",
  "hero-layout:peek":
    "The whole artwork in a rounded card with neighbours peeking in at the sides. Arrows at mid-height.",
  "hero-layout:editorial":
    'Centred "Featured 01 / 03" line and a huge title, then the artwork as a wide rounded card with slide bars, the next title and round arrows.',
  "details:editorial":
    "Centred category line and a huge title, buttons and text below, then the artwork as a wide rounded card, the facts in one row and related titles as rounded tiles. Matches the editorial home page.",
  "details:sidebar": "Main column with the related list beside it on wide screens.",
  "details:stacked": "One column: poster, info, then related below.",
  "details:backdrop": "The content image is the page background behind the leading blocks.",
  "details:cinematic":
    "A tall full-bleed hero holds info and buttons. Facts follow and related becomes a poster rail.",
  "details:split":
    "Blurred strip with the image as a framed card beside the info. Facts inside, related rail below.",
};

const DEFAULT_THEME_NAME: Record<string, string> = {
  "app-config": "Default",
  "client-b": "Blue",
  "client-c": "Indigo + Coral",
  "client-d": "Lime on Black",
};

export const themeName = (clientId: string, brand: string) => DEFAULT_THEME_NAME[clientId] ?? brand;

type GroupDef = {
  kind: PreviewKind;
  id: string;
  title: string;
  label: string;
  blurb: string;
  config: string;
  cols: 1 | 2 | 3;
  stacked: boolean;
  width: number;
  height: number;
  auto: boolean;
  lockTheme?: boolean;
};

const DEFS: GroupDef[] = [
  {
    kind: "header",
    id: "header",
    title: "Header",
    label: "Header",
    blurb:
      "The real Header component in every look. The first nav item is marked active so the active style is visible.",
    config: "template.json → components.header",
    cols: 2,
    stacked: true,
    width: 1280,
    height: 80,
    auto: true,
  },
  {
    kind: "card",
    id: "cards",
    title: "Cards",
    label: "Card",
    blurb: "Identical posters, titles and metadata. Hover each card to compare the interaction.",
    config: "template.json → components.card",
    cols: 3,
    stacked: false,
    width: 720,
    height: 340,
    auto: true,
  },
  {
    kind: "rail",
    id: "rails",
    title: "Rails",
    label: "Rail",
    blurb: "The same rail in every look. Hover the rail to see its arrows.",
    config: "template.json → components.rail",
    cols: 2,
    stacked: false,
    width: 1100,
    height: 420,
    auto: true,
  },
  {
    kind: "heading",
    id: "headings",
    title: "Section headings",
    label: "Heading",
    blurb: "Where the title, subtitle, See all and arrows sit.",
    config: "template.json → components.heading",
    cols: 2,
    stacked: false,
    width: 1000,
    height: 560,
    auto: true,
  },
  {
    kind: "top10",
    id: "top10",
    title: "Top 10",
    label: "Top 10",
    blurb: "Rank styling on the Top 10 rail.",
    config: "template.json → components.top10",
    cols: 2,
    stacked: false,
    width: 1100,
    height: 440,
    auto: true,
  },
  {
    kind: "footer",
    id: "footer",
    title: "Footer",
    label: "Footer",
    blurb: "The real Footer with the sample client's columns.",
    config: "template.json → components.footer",
    cols: 2,
    stacked: false,
    width: 1100,
    height: 360,
    auto: true,
  },
  {
    kind: "hero-look",
    id: "hero-look",
    title: "Hero styling",
    label: "Hero look",
    blurb: "Styling on top of a hero layout. The layout itself is chosen separately below.",
    config: "template.json → components.hero",
    cols: 2,
    stacked: false,
    width: 1280,
    height: 640,
    auto: false,
  },
  {
    kind: "background",
    id: "background",
    title: "Background",
    label: "Background",
    blurb: "Page-level background behind the content.",
    config: "template.json → components.background",
    cols: 2,
    stacked: false,
    width: 1100,
    height: 720,
    auto: false,
  },
  {
    kind: "hero-layout",
    id: "hero-layouts",
    title: "Hero layouts",
    label: "Hero layout",
    blurb:
      "The Hero component with the same slides in every layout. Arrows, dots and swipe all work.",
    config: "client.json → hero.layout",
    cols: 2,
    stacked: false,
    width: 1280,
    height: 640,
    auto: false,
  },
  {
    kind: "details",
    id: "details-layouts",
    title: "Details layouts",
    label: "Details layout",
    blurb:
      "One title, five structures. The block list includes the poster so each layout shows what it does with it.",
    config: "client.json → details.<kind>.layout",
    cols: 2,
    stacked: false,
    width: 1280,
    height: 900,
    auto: false,
  },
  {
    kind: "theme",
    id: "themes",
    title: "Themes",
    label: "Theme",
    blurb:
      "The theme.json of each sample client applied to the same page, through the production theme builder.",
    config: "clients/<id>/theme.json",
    cols: 2,
    stacked: false,
    width: 1280,
    height: 640,
    auto: false,
    lockTheme: true,
  },
  {
    kind: "client",
    id: "clients",
    title: "Client comparison",
    label: "Client",
    blurb:
      "Each client's full home page, built from its own configuration, theme, content and images.",
    config: "clients/<id>/*.json",
    cols: 2,
    stacked: false,
    width: 1280,
    height: 900,
    auto: false,
    lockTheme: true,
  },
];

/** The variants that really exist, read from the code. */
export function variantsOf(kind: PreviewKind, clientIds: readonly string[]): readonly string[] {
  const ui = UI_KIND[kind];
  if (ui) return UI_STYLES[ui];
  if (kind === "hero-layout") return HERO_LAYOUTS;
  if (kind === "details") return DETAIL_LAYOUTS;
  return clientIds;
}

export function buildGroups(
  clientIds: readonly string[],
  clientName: (id: string) => string,
): PreviewGroup[] {
  return DEFS.map((def) => {
    const actual = variantsOf(def.kind, clientIds);
    const specs: PreviewSpec[] = actual.map((variant) => {
      const isClient = def.kind === "client" || def.kind === "theme";
      const name =
        def.kind === "theme"
          ? `${themeName(variant, clientName(variant))}`
          : def.kind === "client"
            ? clientName(variant)
            : cap(variant);
      const ui = UI_KIND[def.kind];
      return {
        id: `${def.kind}/${variant}`,
        kind: def.kind,
        variant,
        title: `${def.label} – ${name}`,
        keyword: ui
          ? `ui.${ui} = "${variant}"`
          : def.kind === "hero-layout"
            ? `hero.layout = "${variant}"`
            : def.kind === "details"
              ? `details.video.layout = "${variant}"`
              : `clients/${variant}/`,
        description: isClient
          ? def.kind === "theme"
            ? `Colours, fonts and radius from ${variant}/theme.json.`
            : `${clientName(variant)}'s own header, hero, sections and footer.`
          : (DESCRIPTION[`${def.kind}:${variant}`] ?? ""),
        width: def.width,
        height: def.height,
        auto: def.auto,
        lockTheme: def.lockTheme ?? false,
      };
    });
    const expected = EXPECTED[def.kind] ?? [];
    const unsupported = expected
      .filter((kw) => !actual.includes(kw))
      .map((kw) => ({ title: `${def.label} – ${cap(kw)}`, keyword: kw }));
    return {
      id: def.id,
      title: def.title,
      blurb: def.blurb,
      config: def.config,
      cols: def.cols,
      stackedByDefault: def.stacked,
      specs,
      unsupported,
    };
  });
}

/** Every `[kind]/[variant]` pair the preview route can render. */
export function previewParams(clientIds: readonly string[]): { kind: string; variant: string }[] {
  return DEFS.flatMap((d) =>
    variantsOf(d.kind, clientIds).map((variant) => ({ kind: d.kind, variant })),
  );
}
