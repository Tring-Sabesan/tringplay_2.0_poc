import { playbackSourceSchema } from "@tringplay/schemas";
import { NotImplementedError } from "@tringplay/utilities";

import type { MediaProvider, PlaybackRequest, PlaybackSource } from "@tringplay/types";

/** Identifies this module in per-client bundle checks (scripts/analyze-bundle.ts). */
export const MODULE_ID = "tp-module:providers/media/custom";

/**
 * DEVELOPMENT-ONLY demo adapter. It hands every title a public sample clip so the watch page can be
 * tried before a real media provider exists. There is no entitlement check and the clips are not
 * the real content. It refuses to run in production.
 */
const VIDEO_SAMPLES = [
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4",
  "https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4",
];
const AUDIO_SAMPLES = [
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
];

/** Same title -> same sample, so a page behaves the same on every visit. */
function pick<T>(items: T[], key: string): T {
  let h = 0;
  for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return items[h % items.length]!;
}

export function createAdapter(): MediaProvider {
  if (process.env.NEXT_PUBLIC_APP_ENV === "production") {
    throw new NotImplementedError("providers/media/custom (demo adapter, development only)");
  }
  return {
    async getPlayback({ kind, id }: PlaybackRequest): Promise<PlaybackSource> {
      const audio = kind === "podcast";
      return playbackSourceSchema.parse({
        url: pick(audio ? AUDIO_SAMPLES : VIDEO_SAMPLES, id),
        type: audio ? "audio" : "video",
        live: kind === "live" ? true : undefined,
      });
    },
    async getAppConfig(): Promise<never> {
      throw new NotImplementedError("providers/media/custom getAppConfig");
    },
    async getMedia(): Promise<never> {
      throw new NotImplementedError("providers/media/custom getMedia");
    },
    async getPlaylist(): Promise<never> {
      // The demo adapter has no catalog: the demo clients keep their lists in content.json.
      throw new NotImplementedError("providers/media/custom getPlaylist");
    },
  };
}
