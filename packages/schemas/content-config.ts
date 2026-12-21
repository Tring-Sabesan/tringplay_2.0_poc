import { z } from "zod";

import {
  brandSchema,
  epgSchema,
  footerSchema,
  heroContentSchema,
  legalSchema,
  seoSchema,
  sectionContentSchema,
  seriesSchema,
  userSchema,
} from "./client-config";

/**
 * content.json: WHAT a client shows. Names, text, images, media, slides, series, channels, EPG,
 * collections, rankings, promo copy, footer and legal text. Nothing here says how it looks:
 * layout, sizes, looks, order and visibility live in template.json.
 */
export const contentSchema = z.object({
  id: z.string(),
  brand: brandSchema,
  user: userSchema,
  /** Slides and optional background of the home hero. */
  hero: heroContentSchema,
  /**
   * Where the hero's slides come from when the app runs on the provider API (`NEXT_PUBLIC_IS_STATIC_CONTENT=false`):
   * the first `limit` titles of the media provider's playlist `contentId`. Omit and the hero is hidden in API mode.
   */
  /** API mode: the home page is built in the browser from the media provider's app config (set by the registry generator, not written by hand). */
  apiHome: z.boolean().optional(),
  heroPlaylist: z
    .object({ contentId: z.string().min(1), limit: z.number().int().min(1).max(10).default(5) })
    .optional(),
  /** Home sections' content. Each has an `id` that template.json `sections` refers to. */
  sections: z.array(sectionContentSchema),
  /**
   * Items of `playlist` sections, by `contentId`. What a playlist holds must fit the component its
   * variant picks (slides for a hero, stories for a rail, ...). A provider adapter can supply these
   * instead once it implements playlists.
   */
  playlists: z.record(z.string(), z.array(z.unknown())).default({}),
  series: seriesSchema.default({ title: "Series", items: [] }),
  epg: epgSchema.default({ title: "TV Guide", channels: [] }),
  footer: footerSchema,
  legal: legalSchema,
  /** What search engines and link previews see. All optional (see `seoSchema`). */
  seo: seoSchema.prefault({}),
  /** Hover clips for video cards (`.mp4`/`.webm` under apps/web/public). Empty = still thumbnails. */
  motionThumbnails: z.array(z.string().regex(/^\/(?!\/).+\.(mp4|webm)$/)).default([]),
});

export type ContentConfig = z.infer<typeof contentSchema>;
