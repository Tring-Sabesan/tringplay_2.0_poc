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
export const MODULE_ID = "tp-module:providers/media/peertube";

const PROVIDER = "peertube";
/** A client points at its own instance with `baseUrl`. */
export const DEFAULT_BASE_URL = "https://peertube.tv";

/**
 * PeerTube has no app config, so the home page is a fixed set of its own listings. A list id is
 * `videos:<sort>` (`/api/v1/videos?sort=<sort>`) or a playlist's uuid (`/video-playlists/<id>`).
 */
const HOME_LISTS = [
  { contentId: "videos:-trending", title: "Trending", featured: true },
  { contentId: "videos:-publishedAt", title: "Latest", featured: false },
  { contentId: "videos:-likes", title: "Most liked", featured: false },
] as const;

const COUNT = 25;

/** One video of a listing or of `/videos/<id>`. Only the fields we use. */
const ptVideoSchema = z.object({
  uuid: z.string().min(1),
  name: z.string().default(""),
  description: z.string().nullish(),
  truncatedDescription: z.string().nullish(),
  category: z.object({ label: z.string().nullish() }).nullish(),
  tags: z.array(z.string()).nullish(),
  duration: z.number().nullish(),
  publishedAt: z.string().nullish(),
  isLive: z.boolean().default(false),
  thumbnailPath: z.string().nullish(),
  previewPath: z.string().nullish(),
});

const ptListSchema = z.object({ data: z.array(ptVideoSchema) });
const ptPlaylistVideosSchema = z.object({ data: z.array(z.object({ video: ptVideoSchema })) });

function absolute(baseUrl: string, path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  return /^https?:\/\//.test(path) ? path : `${baseUrl}${path.startsWith("/") ? "" : "/"}${path}`;
}

function normalizeItem(baseUrl: string, v: z.infer<typeof ptVideoSchema>): MediaItem {
  const tags = v.tags ?? [];
  return {
    id: v.uuid,
    title: v.name,
    description: v.description || v.truncatedDescription || undefined,
    // The preview is the larger picture (`previewPath`); the thumbnail is small.
    image: absolute(baseUrl, v.previewPath ?? v.thumbnailPath),
    category: v.category?.label ?? tags[0],
    tags,
    durationSeconds: v.duration && v.duration > 0 ? Math.round(v.duration) : undefined,
    publishedAt: v.publishedAt ? new Date(v.publishedAt).toISOString() : undefined,
  };
}

function shapeError(what: string, cause: unknown): ProviderError {
  return new ProviderError(PROVIDER, `${what} has an unexpected shape`, { cause });
}

/** Raw `/videos` JSON -> a `MediaPlaylist`. Exported so it can be tested without the network. */
export function normalizeList(
  baseUrl: string,
  id: string,
  title: string,
  raw: unknown,
): MediaPlaylist {
  const parsed = ptListSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`list "${id}"`, parsed.error);
  return {
    id,
    title,
    items: parsed.data.data.map((v) => normalizeItem(baseUrl, v)),
    custom: {},
  };
}

/** Raw `/video-playlists/<id>/videos` JSON -> a `MediaPlaylist`. Exported for tests. */
export function normalizePlaylistVideos(
  baseUrl: string,
  id: string,
  title: string,
  raw: unknown,
): MediaPlaylist {
  const parsed = ptPlaylistVideosSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`playlist "${id}"`, parsed.error);
  return {
    id,
    title,
    items: parsed.data.data.map((e) => normalizeItem(baseUrl, e.video)),
    custom: {},
  };
}

/** Raw `/videos/<id>` JSON -> one `MediaItem`. Exported for tests. */
export function normalizeMedia(baseUrl: string, id: string, raw: unknown): MediaItem {
  const parsed = ptVideoSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`video "${id}"`, parsed.error);
  return normalizeItem(baseUrl, parsed.data);
}

const ptFileSchema = z.object({
  resolution: z.object({ id: z.number() }),
  fileUrl: z.string().nullish(),
});
const ptPlayableSchema = z.object({
  isLive: z.boolean().default(false),
  state: z.object({ id: z.number() }).nullish(),
  files: z.array(ptFileSchema).default([]),
  streamingPlaylists: z.array(z.object({ playlistUrl: z.string().nullish() })).default([]),
});

/** `state.id` 1 = published. Anything else (transcoding, to import, failed) has nothing to play. */
const PUBLISHED = 1;

/**
 * What a `<video>`/`<audio>` can start from: the best web-video MP4 up to 1080p (plays natively;
 * HLS outside Safari would need hls.js), then the HLS master, then an audio-only file. A federated
 * video carries its own origin's absolute URLs. Exported for tests.
 */
export function pickPlayback(id: string, raw: unknown): PlaybackSource {
  const parsed = ptPlayableSchema.safeParse(raw);
  if (!parsed.success) throw shapeError(`video "${id}"`, parsed.error);
  const v = parsed.data;
  if (v.state && v.state.id !== PUBLISHED) {
    throw new ProviderError(PROVIDER, `video "${id}" is not ready to play`);
  }
  const withUrl = v.files.filter((f) => f.fileUrl);
  const mp4 = withUrl
    .filter((f) => f.resolution.id > 0 && f.resolution.id <= 1080)
    .sort((a, b) => b.resolution.id - a.resolution.id)[0];
  const hls = v.streamingPlaylists.find((p) => p.playlistUrl)?.playlistUrl;
  const audio = withUrl.find((f) => f.resolution.id === 0);
  if (mp4?.fileUrl) return { url: mp4.fileUrl, type: "video", mimeType: "video/mp4" };
  if (hls) {
    return {
      url: hls,
      type: "video",
      mimeType: "application/vnd.apple.mpegurl",
      live: v.isLive || undefined,
    };
  }
  if (audio?.fileUrl) return { url: audio.fileUrl, type: "audio", mimeType: "audio/mp4" };
  throw new ProviderError(PROVIDER, `video "${id}" has no playable source`);
}

export type PeerTubeOptions = { baseUrl?: string };

export function createAdapter(options: PeerTubeOptions = {}): MediaProvider {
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
        siteName: "PeerTube",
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
      return normalizeMedia(
        baseUrl,
        id,
        await get(`/videos/${encodeURIComponent(id)}`, `video "${id}"`),
      );
    },
    async getPlaylist(id: string): Promise<MediaPlaylist> {
      if (id.startsWith("videos:")) {
        const sort = id.slice("videos:".length);
        const title = HOME_LISTS.find((l) => l.contentId === id)?.title ?? sort;
        // Safe for work only, no live streams: the cards link to on-demand playback.
        const query = `start=0&count=${COUNT}&sort=${encodeURIComponent(sort)}&skipCount=true&nsfw=false&isLive=false`;
        return normalizeList(baseUrl, id, title, await get(`/videos?${query}`, `list "${id}"`));
      }
      const [meta, videos] = await Promise.all([
        get(`/video-playlists/${encodeURIComponent(id)}`, `playlist "${id}"`),
        get(`/video-playlists/${encodeURIComponent(id)}/videos?count=${COUNT}`, `playlist "${id}"`),
      ]);
      const title = z.object({ displayName: z.string() }).safeParse(meta);
      return normalizePlaylistVideos(
        baseUrl,
        id,
        title.success ? title.data.displayName : "",
        videos,
      );
    },
    async getPlayback(request: PlaybackRequest): Promise<PlaybackSource> {
      // Fetched in the browser on every play. Who may watch is PeerTube's decision (a private or
      // password-protected video answers 401/403 here); the page never grants access.
      const raw = await get(`/videos/${encodeURIComponent(request.id)}`, `video "${request.id}"`);
      return pickPlayback(request.id, raw);
    },
  };
}
