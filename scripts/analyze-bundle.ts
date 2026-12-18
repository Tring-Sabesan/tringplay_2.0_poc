// Checks apps/web/.next after a build: every module a client enables must be in its output, and
// every other feature/provider (and other clients' brands) must be absent.
// Usage: tsx scripts/analyze-bundle.ts <clientId>   (run after `next build` for that client)
import fs from "node:fs";
import path from "node:path";

import { generateRegistries } from "./generate-registries";
import { listClientIds, readRawClient, ROOT, isPlaceholder } from "./lib/client-files";

const NEXT_DIR = path.join(ROOT, "apps/web/.next");

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (["cache", "types", "dev", "diagnostics"].includes(e.name)) continue;
      walk(p, out);
    } else if (/\.(js|mjs|html|rsc|json)$/.test(e.name)) out.push(p);
  }
  return out;
}

/** Every `MODULE_ID = "tp-module:..."` declared in packages/features and packages/providers. */
function allModuleIds(): { id: string; modulePath: string }[] {
  const found: { id: string; modulePath: string }[] = [];
  const visit = (dir: string, rel: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory() && e.name !== "node_modules")
        visit(path.join(dir, e.name), `${rel}/${e.name}`);
      else if (e.name === "index.ts") {
        const m = /MODULE_ID = "(tp-module:[^"]+)"/.exec(
          fs.readFileSync(path.join(dir, e.name), "utf8"),
        );
        const id = m?.[1];
        if (id) found.push({ id, modulePath: rel });
      }
    }
  };
  visit(path.join(ROOT, "packages/features"), "features");
  visit(path.join(ROOT, "packages/providers"), "providers");
  return found;
}

export type BundleCheck = {
  name: string;
  expected: "present" | "absent";
  actual: "present" | "absent";
  ok: boolean;
};

export function analyzeBundle(clientId: string) {
  if (!fs.existsSync(NEXT_DIR)) throw new Error("apps/web/.next not found. Build first.");
  const report = generateRegistries(clientId);
  const files = walk(NEXT_DIR);
  const corpus = files.map((f) => fs.readFileSync(f, "utf8"));
  const has = (needle: string) => corpus.some((c) => c.includes(needle));

  const includedPaths = new Set(
    [...report.features, ...report.providers].filter((m) => m.included).map((m) => m.modulePath),
  );
  const checks: BundleCheck[] = [];
  for (const { id, modulePath } of allModuleIds()) {
    const expected = includedPaths.has(modulePath) ? "present" : "absent";
    const actual = has(id) ? "present" : "absent";
    checks.push({ name: id, expected, actual, ok: expected === actual });
  }

  // Client isolation: the selected client's brand is in the output, other clients' brands are not.
  for (const other of listClientIds()) {
    const raw = readRawClient(other);
    if (isPlaceholder(raw)) continue;
    const brand = (raw.content as { brand: { name: string } }).brand.name;
    const expected = other === clientId ? "present" : "absent";
    const actual = has(brand) ? "present" : "absent";
    checks.push({ name: `brand:${other} (${brand})`, expected, actual, ok: expected === actual });
  }

  const jsBytes = files
    .filter((f) => f.includes(`${path.sep}static${path.sep}chunks${path.sep}`) && f.endsWith(".js"))
    .reduce((n, f) => n + fs.statSync(f).size, 0);
  const result = { clientId, jsBytes, checks, ok: checks.every((c) => c.ok) };
  const dir = path.join(ROOT, "config/generated/reports");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${clientId}.json`), JSON.stringify(result, null, 2));
  return result;
}

if (import.meta.filename === process.argv[1]) {
  const clientId = process.argv[2];
  if (!clientId) {
    console.error("Usage: tsx scripts/analyze-bundle.ts <clientId>");
    process.exit(1);
  }
  const r = analyzeBundle(clientId);
  console.warn(`Bundle check for ${r.clientId} (client JS ${(r.jsBytes / 1024).toFixed(0)} KiB)`);
  for (const c of r.checks) {
    console.warn(`  ${c.ok ? "✓" : "✗"} ${c.name}: expected ${c.expected}, found ${c.actual}`);
  }
  process.exit(r.ok ? 0 : 1);
}
