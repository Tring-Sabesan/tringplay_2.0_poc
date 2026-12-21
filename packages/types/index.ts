import type { ContentKind } from "@tringplay/constants";

import type { Price } from "./providers";

/** Normalized content shown on a details page. UI depends on this, never on raw client JSON. */
type ContentBase = {
  kind: ContentKind;
  slug: string;
  title: string;
  image?: string;
  description?: string;
  category?: string;
  time?: string;
  /** Behind the paywall. UX only: whether the viewer may play is the provider's decision. */
  locked?: boolean;
  /** Motion thumbnail (muted clip played on hover). Videos only. */
  preview?: string;
  /** What buying this title on its own costs. Shown in the paywall; the provider charges. */
  price?: Price;
  /** Not in this client's JSON: a title the media provider listed (`slug` is the provider's own id). It has no details page. */
  fromProvider?: boolean;
};

export type VideoContent = ContentBase & {
  kind: "video";
  badge?: "breaking" | "developing";
  duration?: string;
};

export type LiveContent = ContentBase & {
  kind: "live";
  /** `live` is on air now; `upcoming` is a scheduled event. */
  status: "live" | "upcoming";
  channelName?: string;
  channelCode?: string;
  slot?: string;
  watching?: string;
  progress?: number;
  startsAt?: string;
  month?: string;
  day?: string;
};

export type PodcastContent = ContentBase & {
  kind: "podcast";
  show: string;
  episode: string;
  duration: string;
};

export type ContentDetail = VideoContent | LiveContent | PodcastContent;
export * from "./providers";

/** Normalized series for the listing and hub pages. */
export type SeriesEpisode = {
  /** Slug of the matching `video` content, so `/details` and `/watch` links work. */
  slug: string;
  number: number;
  title: string;
  duration: string;
  description?: string;
  image?: string;
};

export type SeriesSeason = { title: string; episodes: SeriesEpisode[] };

export type SeriesDetail = {
  slug: string;
  title: string;
  image?: string;
  imagePosition?: string;
  description?: string;
  category?: string;
  year?: string;
  seasons: SeriesSeason[];
};

/** One resolved entry of a collection section. */
export type CollectionEntry = {
  type: "series" | ContentKind;
  title: string;
  href: string;
  image?: string;
  subtitle?: string;
  preview?: string;
  /** Rank change from a `top10` reference ("+3", "-2", "new", "same"). */
  trend?: string;
};

/** One program on the TV guide, positioned in minutes since local midnight. */
export type EpgProgram = {
  title: string;
  startMin: number;
  endMin: number;
  category?: string;
  description?: string;
  image?: string;
  /** Details page of the matching video/live content, when the catalog has it. */
  href?: string;
};

export type EpgChannel = { code: string; name: string; programs: EpgProgram[] };

export type Epg = { title: string; subtitle?: string; channels: EpgChannel[] };

/** The few fields a rail, search result or notification needs (small enough to pass to client components). */
export type ContentSummary = {
  kind: ContentKind;
  slug: string;
  title: string;
  image?: string;
  category?: string;
  /** One line under the title: show and episode, channel, or time. */
  subtitle?: string;
  live?: "live" | "upcoming";
  locked?: boolean;
  preview?: string;
  /** Human-readable start of an upcoming event. */
  startsAt?: string;
  /** Lower-cased text that search matches against. Only set when requested. */
  text?: string;
};

/**
 * One title as a media provider's catalog describes it, already normalized: no vendor field names,
 * durations in seconds, dates as ISO strings. The section seam turns these into card items.
 */
export type MediaItem = {
  id: string;
  title: string;
  description?: string;
  image?: string;
  /** First tag the provider carries, when any. */
  category?: string;
  tags: string[];
  durationSeconds?: number;
  /** ISO date the title was published. */
  publishedAt?: string;
  /** `false` for a container (series, hub) that has nothing to play itself. Unknown = assume playable. */
  playable?: boolean;
};

/** One home list as the provider's app config describes it. */
export type AppSection = {
  /** The provider's playlist id. */
  contentId: string;
  /** May be empty: the playlist's own title is then used. */
  title: string;
  kind: "playlist" | "continue_watching" | "favorites";
  featured: boolean;
  /** The provider's custom parameters for this list, as strings (e.g. `variant`, `showTitle`). */
  custom: Record<string, string>;
};

/** What the provider says the app's home page is made of. */
export type AppConfig = { siteName: string; sections: AppSection[] };

/** A provider-side list of titles (what `content.json` calls a playlist). */
export type MediaPlaylist = {
  id: string;
  title: string;
  items: MediaItem[];
  /** The provider's custom parameters on this list, as strings (e.g. `variant`: which look to draw). */
  custom: Record<string, string>;
};
