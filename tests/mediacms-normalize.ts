// Run: pnpm exec tsx tests/mediacms-normalize.ts   (network: the public demo)
import assert from "node:assert/strict";

import { createAdapter } from "@tringplay/providers/media/mediacms";

async function main(): Promise<void> {
  const mc = createAdapter();
  const cfg = await mc.getAppConfig();
  assert.equal(cfg.sections[0]?.contentId, "show:featured");
  const featured = await mc.getPlaylist("show:featured");
  assert.ok(featured.items.length > 0);
  const first = featured.items[0]!;
  assert.ok(first.image?.startsWith("https://"));
  const all = await mc.getPlaylist("all");
  assert.ok(all.items.length > 0);
  const media = await mc.getMedia(first.id);
  assert.equal(media.id, first.id);
  const src = await mc.getPlayback({ kind: "video", id: first.id });
  assert.ok(src.url.startsWith("https://"));
  const head = await fetch(src.url, { method: "HEAD" });
  assert.ok(head.ok, `playback url answered ${head.status}`);
  process.stdout.write(`ok ${src.mimeType}\n`);
}

void main();
