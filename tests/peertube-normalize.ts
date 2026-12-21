// Run: pnpm exec tsx tests/peertube-normalize.ts   (network: peertube.tv)
import assert from "node:assert/strict";

import { createAdapter } from "@tringplay/providers/media/peertube";

async function main(): Promise<void> {
  const pt = createAdapter();
  const cfg = await pt.getAppConfig();
  assert.equal(cfg.sections[0]?.contentId, "videos:-trending");
  const list = await pt.getPlaylist("videos:-publishedAt");
  assert.ok(list.items.length > 0);
  const first = list.items[0]!;
  assert.ok(first.image?.startsWith("https://"));
  const media = await pt.getMedia(first.id);
  assert.equal(media.id, first.id);
  const src = await pt.getPlayback({ kind: "video", id: first.id });
  assert.ok(src.url.startsWith("https://"));
  process.stdout.write(`ok ${src.mimeType}\n`);
}

void main();
