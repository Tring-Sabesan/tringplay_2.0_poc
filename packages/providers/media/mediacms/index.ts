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
export const MODULE_ID = "tp-module:providers/media/mediacms";

const PROVIDER = "mediacms";
/** MediaCMS's public demo. A client points at its own install with `baseUrl`. */
export const DEFAULT_BASE_URL = "https://demo.mediacms.io";

/**
 * MediaCMS has no app config, so the home page is a fixed set of its own listings. A list id is
 * `show:<name>` (`/api/v1/media?show=<name>`), `all` (`/api/v1/media`, every public title) or a
 * playlist's `friendly_token`.
 */
const HOME_LISTS = [
  { contentId: "show:featured", title: "Featured", featured: true },
  { contentId: "show:latest", title: "Latest", featured: false },
  { contentId: "show:recommended", title: "Recommended", featured: false },
  { contentId: "all", title: "All videos", featured: false },
] as const;

/** One entry of a listing (`/media`, a playlist) or of `/media/<token>`. Only the fields we use. */
const mcMediaSchema = z.object({
  friendly_token: z.string().min(1),
  title: z.string().default(""),
  description: z.string().nullish(),
  add_date: z.string().nullish(),
  media_type: z.string().nullish(),
  duration: z.number().nullish(),
  thumbnail_url: z.string().nullish(),
  poster_url: z.string().nullish(),
  encoding_status: z.string().nullish(),
  /** Only on `/media/<token>`. */
  categories_info: z.array(z.object({ title: z.string() })).nullish(),
  tags_info: z.array(z.object({ title: z.string() })).nullish(),
});

const mcListSchema = z.object({ results: z.array(mcMediaSchema) });
const mcPlaylistSchema = z.object({
  title: z.string().default(""),
  playlist_media: z.array(mcMediaSchema),
});

/** MediaCMS returns site-relative paths from some endpoints and absolute URLs from others. */
function absolute(baseUrl: string, path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  return /^https?:\/\//.test(path) ? path : `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}

function normalizeItem(baseUrl: string, m: z.infer<typeof mcMediaSchema>): MediaItem {
  const tags = (m.tags_info ?? []).map((t) => t.title);
  return {
    id: m.friendly_token,
    title: m.title,
    description: m.description || undefined,
    // The poster is the larger picture; listings only carry the thumbnail.
    image: absolute(baseUrl, m.poster_url ?? m.thumbnail_url),
    category: m.categories_info?.[0]?.title ?? tags[0],
    tags,
    durationSeconds: m.duration && m.duration > 0 ? Math.round(m.duration) : undefined,
    publishedAt: m.add_date ? new Date(m.add_date).toISOString() : undefined,
    // Still encoding (or failed): nothing to play yet. Unknown status = assume playable.
    playable: m.encoding_status ? m.encoding_status === "success" : undefined,
  };
}

function shapeError(what: string, cause: unknown): ProviderError {
  return new ProviderError(PROVIDER, `${what} has an unexpected shape`, { cause });
}

/** Raw `/media?show=...` JSON -> a `MediaPlaylist`. Exported so it can be tested without the network. */
export function normalizeList(
  baseUrl: string,
  id: string,
  title: string,
  raw: unknown,
): MediaPlaylist {
  const parsed = mcListSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`list "${id}"`, parsed.error);
  return {
    id,
    title,
    items: parsed.data.results.map((m) => normalizeItem(baseUrl, m)),
    custom: {},
  };
}

/** Raw `/playlists/<token>` JSON -> a `MediaPlaylist`. Exported for tests. */
export function normalizePlaylist(baseUrl: string, id: string, raw: unknown): MediaPlaylist {
  const parsed = mcPlaylistSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`playlist "${id}"`, parsed.error);
  return {
    id,
    title: parsed.data.title,
    items: parsed.data.playlist_media.map((m) => normalizeItem(baseUrl, m)),
    custom: {},
  };
}

/** Raw `/media/<token>` JSON -> one `MediaItem`. Exported for tests. */
export function normalizeMedia(baseUrl: string, id: string, raw: unknown): MediaItem {
  const parsed = mcMediaSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`media "${id}"`, parsed.error);
  // `/media/<token>` has no `friendly_token` of its own in some versions; the id we asked for is it.
  return normalizeItem(baseUrl, parsed.data);
}

const mcPlayableSchema = z.object({
  media_type: z.string().nullish(),
  encoding_status: z.string().nullish(),
  /** `{ "1080": { "h264": { url, status } } }` */
  encodings_info: z
    .record(
      z.string(),
      z.record(z.string(), z.object({ url: z.string().nullish(), status: z.string().nullish() })),
    )
    .nullish(),
  hls_info: z.object({ master_file: z.string().nullish() }).nullish(),
  original_media_url: z.string().nullish(),
});

/**
 * What a `<video>`/`<audio>` can start from: the best H.264 MP4 up to 1080p (plays natively in
 * every browser; HLS outside Safari would need hls.js), then the HLS master, then the original
 * file. Exported for tests.
 */
export function pickPlayback(baseUrl: string, id: string, raw: unknown): PlaybackSource {
  const parsed = mcPlayableSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`media "${id}"`, parsed.error);
  const m = parsed.data;
  const isAudio = m.media_type === "audio";
  if (m.encoding_status && m.encoding_status !== "success") {
    throw new ProviderError(PROVIDER, `media "${id}" is not ready to play (${m.encoding_status})`);
  }
  const mp4 = Object.entries(m.encodings_info ?? {})
    .map(([height, codecs]) => ({ height: Number(height), url: codecs["h264"]?.url }))
    .filter((e) => e.url && e.height <= 1080)
    .sort((a, b) => b.height - a.height)[0];
  const hls = m.hls_info?.master_file;
  const original = m.original_media_url;
  const found = mp4?.url
    ? { path: mp4.url, mime: "video/mp4" }
    : hls
      ? { path: hls, mime: "application/vnd.apple.mpegurl" }
      : original
        ? { path: original, mime: isAudio ? "audio/mpeg" : "video/mp4" }
        : undefined;
  const url = absolute(baseUrl, found?.path);
  if (!found || !url) throw new ProviderError(PROVIDER, `media "${id}" has no playable source`);
  return {
    url,
    type: isAudio ? "audio" : "video",
    mimeType: isAudio && found.mime === "video/mp4" ? "audio/mpeg" : found.mime,
  };
}

export type MediaCmsOptions = { baseUrl?: string };

export function createAdapter(options: MediaCmsOptions = {}): MediaProvider {
  const baseUrl = (options.baseUrl ?? DEFAULT_BASE_URL).replace(/\/+$/, "");

  async function get(path: string, what: string): Promise<unknown> {
    let res: Response;
    try {
      res = await fetch(`${baseUrl}/api/v1${path}`, { headers: { Accept: "application/json" } });
    } catch (cause) {
      throw new ProviderError(PROVIDER, `could not reach ${what}`, { cause });
    }
    if (!res.ok) {
      throw new ProviderError(PROVIDER, `${what} answered ${res.status}`, { status: res.status });
    }
    return res.json();
  }

  return {
    async getAppConfig(): Promise<AppConfig> {
      return {
        siteName: "MediaCMS",
        sections: HOME_LISTS.map((l) => ({
          contentId: l.contentId,
          title: l.title,
          kind: "playlist",
          featured: l.featured,
          custom: {},
        })),
      };
    },
    async getMedia(id: string): Promise<MediaItem> {
      const raw = await get(`/media/${encodeURIComponent(id)}`, `media "${id}"`);
      return normalizeMedia(baseUrl, id, { friendly_token: id, ...(raw as object) });
    },
    async getPlaylist(id: string): Promise<MediaPlaylist> {
      if (id === "all") {
        const raw = await get("/media", `list "${id}"`);
        return normalizeList(baseUrl, id, "All videos", raw);
      }
      if (id.startsWith("show:")) {
        const name = id.slice("show:".length);
        const title = HOME_LISTS.find((l) => l.contentId === id)?.title ?? name;
        const raw = await get(`/media?show=${encodeURIComponent(name)}`, `list "${id}"`);
        return normalizeList(baseUrl, id, title, raw);
      }
      const raw = await get(`/playlists/${encodeURIComponent(id)}`, `playlist "${id}"`);
      return normalizePlaylist(baseUrl, id, raw);
    },
    async getPlayback(request: PlaybackRequest): Promise<PlaybackSource> {
      // Fetched in the browser on every play. Who may watch is MediaCMS's decision (a private or
      // restricted media answers 401/403 here); the page never grants access.
      const raw = await get(`/media/${encodeURIComponent(request.id)}`, `media "${request.id}"`);
      return pickPlayback(baseUrl, request.id, raw);
    },
  };
}
