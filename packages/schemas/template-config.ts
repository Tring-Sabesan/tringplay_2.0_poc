import { BUTTON_RADII, UI_STYLES } from "@tringplay/constants";
import { z } from "zod";

import {
  authSchema,
  detailsSchema,
  heroOptionsSchema,
  playerSchema,
  sectionTemplateSchema,
  settingsSchema,
  variantSchema,
} from "./client-config";

const visible = z.boolean().default(true);

/** A component that has a look (`variant`, a keyword from UI_STYLES) and can be switched off. */
const looks = <K extends keyof typeof UI_STYLES>(key: K) =>
  z.object({
    variant: z.enum(UI_STYLES[key]).default(UI_STYLES[key][0]),
    visible,
  });

/**
 * template.json: HOW a client looks. Component looks, layouts, sizes, order and visibility. It has
 * no titles, text or images, so one template can show any client's content.
 *
 * Section kinds that are not listed under `components` (channels, collection, advertisement,
 * podcast, topics, rail, top10) are configured per section in `sections`.
 */
export const templateSchema = z.object({
  components: z
    .object({
      header: looks("header").prefault({}),
      /** `variant` is the look (classic|playful); the rest is the slider (layout, height, autoplay, ...). */
      hero_section: heroOptionsSchema
        .extend({
          variant: z.enum(UI_STYLES.hero).default("classic"),
          visible,
        })
        .prefault({}),
      heading: looks("heading").prefault({}),
      cards: looks("card").prefault({}),
      rail: looks("rail").prefault({}),
      top10: looks("top10").prefault({}),
      footer: looks("footer").prefault({}),
      background: looks("background").prefault({}),
      /** Shared by every button in the app (hero, details, forms, settings, ...). */
      buttons: z.object({ radius: z.enum(BUTTON_RADII).default("soft") }).prefault({}),
    })
    .prefault({}),
  /** The home page's sections: order, visibility and per-type options. Content is looked up by `id`. */
  sections: z.array(sectionTemplateSchema),
  /**
   * Named ways to draw a section. A section picks one with `custom.variant`; each names the
   * component that draws it (`hero`, `rail`, `top10`, ...) and that component's options. A section
   * type also works as a variant name without being listed (`rail` draws the plain rail).
   */
  variants: z.record(z.string(), variantSchema).default({}),
  /** Variant used by a `playlist` section whose own variant is missing or unknown. */
  default_variant: z.string().default("rail"),
  /** Details page layout and ordered blocks per content kind. */
  details_page: detailsSchema.optional(),
  /** Watch page options and blocks under the player. */
  player_page: playerSchema.optional(),
  /** Sign-in methods offered. */
  auth: authSchema.optional(),
  /** Which cards the settings page shows, in order. */
  settings: settingsSchema.optional(),
});

export type TemplateConfig = z.infer<typeof templateSchema>;
