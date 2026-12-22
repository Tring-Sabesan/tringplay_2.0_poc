// Run: pnpm exec tsx tests/jwplayer-normalize.ts
import assert from "node:assert/strict";

import {
  normalizeAppConfig,
  normalizePlaylist,
  pickPlayback,
} from "@tringplay/providers/media/jwplayer";

const raw = {
  title: "Featured",
  kind: "PLAYLIST",
  variant: "headlines",
  feedid: "LIST1",
  playlist: [
    {
      mediaid: "AbCd1234",
      title: "Movie A",
      description: "A film.",
      image: "https://cdn.jwplayer.com/v2/media/AbCd1234/poster.jpg?width=1920",
      images: [
        { src: "https://x/320.jpg", width: 320 },
        { src: "https://x/1280.jpg", width: 1280 },
        { src: "https://x/1920.jpg", width: 1920 },
      ],
      duration: 3600.4,
      pubdate: 1700000000,
      tags: "Action, Thriller",
      sources: [{ file: "https://x/a.m3u8", type: "application/vnd.apple.mpegurl" }],
    },
    { mediaid: "Zz9", title: "Bare", duration: 0, tags: "" },
  ],
};

const p = normalizePlaylist("LIST1", raw);
assert.equal(p.id, "LIST1");
assert.equal(p.items.length, 2);
assert.deepEqual(p.custom, { variant: "headlines" }); // JW's own keys are not custom parameters
const [a, b] = p.items;
assert.equal(a?.id, "AbCd1234");
assert.equal(a?.image, "https://x/1280.jpg"); // widest rendition up to 1280
assert.equal(a?.durationSeconds, 3600);
assert.equal(a?.publishedAt, "2023-11-14T22:13:20.000Z");
assert.deepEqual(a?.tags, ["Action", "Thriller"]);
assert.equal(a?.category, "Action");
assert.equal(b?.durationSeconds, undefined); // 0 means unknown
assert.equal(b?.category, undefined);
assert.equal(b?.image, undefined);
assert.throws(
  () => normalizePlaylist("BAD", { playlist: [{ title: "no id" }] }),
  /unexpected shape/,
);
assert.throws(() => normalizePlaylist("BAD", null), /unexpected shape/);

const media = (sources: { file: string; type: string }[]) => ({
  playlist: [{ mediaid: "M1", sources }],
});
const hls = {
  file: "https://cdn.jwplayer.com/manifests/M1.m3u8",
  type: "application/vnd.apple.mpegurl",
};
const m4a = { file: "https://cdn.jwplayer.com/videos/M1.m4a", type: "audio/mp4" };
assert.deepEqual(pickPlayback("M1", media([m4a, hls]), { kind: "video" }), {
  url: hls.file,
  type: "video",
  mimeType: hls.type,
  live: undefined,
});
assert.equal(pickPlayback("M1", media([hls, m4a]), { kind: "podcast" }).type, "audio");
assert.equal(pickPlayback("M1", media([hls]), { kind: "live" }).live, true);
assert.throws(
  () =>
    pickPlayback("H", media([{ file: "None", type: "application/octet-stream" }]), {
      kind: "video",
    }),
  /no playable source/,
);

const app = normalizeAppConfig({
  siteName: "Site",
  content: [
    { contentId: "F1", type: "playlist", featured: true, title: "", custom: { showTitle: "true" } },
    { contentId: "C1", type: "continue_watching", featured: false },
    {
      contentId: "P2",
      type: "playlist",
      featured: false,
      title: "News",
      custom: { variant: "headlines" },
    },
    { contentId: "X", type: "something_new", featured: false },
  ],
});
assert.deepEqual(
  app.sections.map((x) => x.contentId),
  ["F1", "C1", "P2"],
); // unknown kinds are skipped
assert.equal(app.sections[0]?.featured, true);
assert.equal(app.sections[2]?.custom.variant, "headlines");
assert.deepEqual(app.sections[1]?.custom, {});
assert.throws(() => normalizeAppConfig({ content: "no" }), /unexpected shape/);
console.warn("jwplayer normalize: ok");
