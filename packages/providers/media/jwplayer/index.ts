import { ProviderError } from "@tringplay/utilities";
import { z } from "zod";

import type {
  AppConfig,
  MediaItem,
  MediaPlaylist,
  MediaProvider,
  PlaybackRequest,
  PlaybackSource,
} from "@tringplay/types";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/media/jwplayer";

const PROVIDER = "jwplayer";
/** JW Player's public Delivery API. Playlists are readable without a key; protected ones are the provider's call. */
const API_BASE = "https://cdn.jwplayer.com";

/** What the Delivery API returns for one media entry. Only the fields we use; everything else is ignored. */
const jwMediaSchema = z.object({
  mediaid: z.string().min(1),
  title: z.string().default(""),
  description: z.string().nullish(),
  image: z.string().nullish(),
  images: z.array(z.object({ src: z.string(), width: z.number() })).nullish(),
  /** Seconds. Live and some imported entries carry 0 or nothing. */
  duration: z.number().nullish(),
  /** Unix seconds. */
  pubdate: z.number().nullish(),
  /** One comma-separated string. */
  tags: z.string().nullish(),
  /** Containers (series, hubs) carry a placeholder source instead of a file. */
  sources: z.array(z.object({ file: z.string() })).nullish(),
});

/** Top-level keys of a playlist response that are JW Player's own; any other string is a custom parameter. */
const JW_PLAYLIST_KEYS = new Set([
  "title",
  "description",
  "kind",
  "feedid",
  "siteid",
  "feed_instance_id",
]);

const jwPlaylistSchema = z
  .object({
    title: z.string().default(""),
    playlist: z.array(jwMediaSchema),
  })
  .loose();

/** Widest rendition up to 1280px (a card never needs more); the plain `image` when there are none. */
function pickImage(m: z.infer<typeof jwMediaSchema>): string | undefined {
  const fit = (m.images ?? []).filter((i) => i.width <= 1280).sort((a, b) => b.width - a.width)[0];
  return fit?.src ?? m.image ?? undefined;
}

function normalizeItem(m: z.infer<typeof jwMediaSchema>): MediaItem {
  const tags = (m.tags ?? "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  return {
    id: m.mediaid,
    title: m.title,
    description: m.description || undefined,
    image: pickImage(m),
    category: tags[0],
    tags,
    durationSeconds: m.duration && m.duration > 0 ? Math.round(m.duration) : undefined,
    publishedAt: m.pubdate ? new Date(m.pubdate * 1000).toISOString() : undefined,
    playable: m.sources ? m.sources.some((s) => /^https?:\/\//.test(s.file)) : undefined,
  };
}

/** Raw Delivery API playlist JSON -> the shared `MediaPlaylist`. Exported so it can be tested without the network. */
export function normalizePlaylist(id: string, raw: unknown): MediaPlaylist {
  const parsed = jwPlaylistSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProviderError(PROVIDER, `playlist "${id}" has an unexpected shape`, {
      cause: parsed.error,
    });
  }
  const custom = Object.fromEntries(
    Object.entries(parsed.data).flatMap(([k, v]) =>
      !JW_PLAYLIST_KEYS.has(k) && k !== "playlist" && typeof v === "string" ? [[k, v]] : [],
    ),
  );
  return { id, title: parsed.data.title, items: parsed.data.playlist.map(normalizeItem), custom };
}

const jwSourceSchema = z.object({ file: z.string(), type: z.string() });
const jwMediaResponseSchema = z.object({
  playlist: z.array(
    z.object({ mediaid: z.string(), sources: z.array(jwSourceSchema).default([]) }),
  ),
});

/**
 * Picks what a `<video>`/`<audio>` can start from a media entry's sources: HLS first, then MP4, then
 * audio. Series/hub containers carry a placeholder source (`file: "None"`), which is not playable.
 * Exported so it can be tested without the network.
 */
export function pickPlayback(
  id: string,
  raw: unknown,
  request: Pick<PlaybackRequest, "kind">,
): PlaybackSource {
  const parsed = jwMediaResponseSchema.safeParse(raw);
  const sources = parsed.success ? (parsed.data.playlist[0]?.sources ?? []) : [];
  const playable = sources.filter((s) => /^https?:\/\//.test(s.file));
  const hls = playable.find((s) => s.type === "application/vnd.apple.mpegurl");
  const mp4 = playable.find((s) => s.type === "video/mp4");
  const audio = playable.find((s) => s.type.startsWith("audio/"));
  const pick = request.kind === "podcast" ? (audio ?? hls ?? mp4) : (hls ?? mp4 ?? audio);
  if (!pick) throw new ProviderError(PROVIDER, `media "${id}" has no playable source`);
  return {
    url: pick.file,
    type: pick.type.startsWith("audio/") ? "audio" : "video",
    mimeType: pick.type,
    live: request.kind === "live" || undefined,
  };
}

/** Raw `/v2/media/<id>` JSON -> one `MediaItem`. Exported so it can be tested without the network. */
export function normalizeMedia(id: string, raw: unknown): MediaItem {
  const parsed = z.object({ playlist: z.array(jwMediaSchema).min(1) }).safeParse(raw);
  if (!parsed.success) {
    throw new ProviderError(PROVIDER, `media "${id}" has an unexpected shape`, {
      cause: parsed.error,
    });
  }
  return normalizeItem(parsed.data.playlist[0] as z.infer<typeof jwMediaSchema>);
}

const jwAppConfigSchema = z.object({
  siteName: z.string().default(""),
  content: z.array(
    z.object({
      contentId: z.string().min(1),
      type: z.string(),
      title: z.string().nullish(),
      featured: z.boolean().default(false),
      custom: z.record(z.string(), z.unknown()).nullish(),
    }),
  ),
});

const APP_SECTION_KINDS = ["playlist", "continue_watching", "favorites"] as const;

/** Raw app config JSON -> the home page's lists. Exported so it can be tested without the network. */
export function normalizeAppConfig(raw: unknown): AppConfig {
  const parsed = jwAppConfigSchema.safeParse(raw);
  if (!parsed.success) {
    throw new ProviderError(PROVIDER, "the app config has an unexpected shape", {
      cause: parsed.error,
    });
  }
  const sections = parsed.data.content.flatMap((c) => {
    const kind = APP_SECTION_KINDS.find((k) => k === c.type);
    if (!kind) return [];
    const custom = Object.fromEntries(
      Object.entries(c.custom ?? {}).map(([k, v]) => [k, String(v)]),
    );
    return [{ contentId: c.contentId, title: c.title ?? "", kind, featured: c.featured, custom }];
  });
  return { siteName: parsed.data.siteName, sections };
}

export type JwPlayerOptions = { appConfigId?: string };

export function createAdapter(options: JwPlayerOptions = {}): MediaProvider {
  return {
    async getAppConfig(): Promise<AppConfig> {
      const id = options.appConfigId;
      if (!id) throw new ProviderError(PROVIDER, "no appConfigId is set for this client");
      let res: Response;
      try {
        res = await fetch(`${API_BASE}/apps/configs/${encodeURIComponent(id)}.json`);
      } catch (cause) {
        throw new ProviderError(PROVIDER, `could not reach app config "${id}"`, { cause });
      }
      if (!res.ok) {
        throw new ProviderError(PROVIDER, `app config "${id}" answered ${res.status}`, {
          status: res.status,
        });
      }
      return normalizeAppConfig(await res.json());
    },
    async getMedia(id: string): Promise<MediaItem> {
      let res: Response;
      try {
        res = await fetch(`${API_BASE}/v2/media/${encodeURIComponent(id)}`);
      } catch (cause) {
        throw new ProviderError(PROVIDER, `could not reach media "${id}"`, { cause });
      }
      if (!res.ok) {
        throw new ProviderError(PROVIDER, `media "${id}" answered ${res.status}`, {
          status: res.status,
        });
      }
      return normalizeMedia(id, await res.json());
    },
    async getPlaylist(id: string): Promise<MediaPlaylist> {
      let res: Response;
      try {
        res = await fetch(`${API_BASE}/v2/playlists/${encodeURIComponent(id)}?format=json`);
      } catch (cause) {
        throw new ProviderError(PROVIDER, `could not reach playlist "${id}"`, { cause });
      }
      if (!res.ok) {
        throw new ProviderError(PROVIDER, `playlist "${id}" answered ${res.status}`, {
          status: res.status,
        });
      }
      return normalizePlaylist(id, await res.json());
    },
    async getPlayback(request: PlaybackRequest): Promise<PlaybackSource> {
      // Fetched in the browser on every play so a signed URL is fresh. Who may watch is JW Player's decision.
      let res: Response;
      try {
        res = await fetch(`${API_BASE}/v2/media/${encodeURIComponent(request.id)}`);
      } catch (cause) {
        throw new ProviderError(PROVIDER, `could not reach media "${request.id}"`, { cause });
      }
      if (!res.ok) {
        throw new ProviderError(PROVIDER, `media "${request.id}" answered ${res.status}`, {
          status: res.status,
        });
      }
      return pickPlayback(request.id, await res.json(), request);
    },
  };
}
