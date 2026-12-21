import { PROVIDER_TYPES } from "@tringplay/constants";
import { z } from "zod";

import { navItemSchema } from "./client-config";

/**
 * `config/api/content.json`: what every client uses when the app runs on the provider API
 * (`NEXT_PUBLIC_IS_STATIC_CONTENT=false`). It is shared: the client folders only decide how it looks
 * (template, theme), never what it holds. The home page's lists, their order and their looks come
 * from the provider's own app config (`appConfigId`), not from JSON here.
 * `scripts/generate-registries.ts` swaps it in.
 */
export const apiContentSchema = z.object({
  /** The media provider every client uses in API mode (replaces `providers.json` `media`). */
  media: z.enum(PROVIDER_TYPES.media),
  /** JW Player: the id in `cdn.jwplayer.com/apps/configs/<id>.json`. */
  appConfigId: z.string().min(1),
  /** Header menu. */
  navigation: z.array(navItemSchema).min(1),
});

export type ApiContent = z.infer<typeof apiContentSchema>;
