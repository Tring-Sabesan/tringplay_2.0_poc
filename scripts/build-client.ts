// Builds the web app for one client and verifies the output. Usage: pnpm build:client <clientId>
// validate config -> generate registries -> next build -> bundle check
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { analyzeBundle } from "./analyze-bundle";
import { generateRegistries } from "./generate-registries";
import { ROOT, validateClient } from "./lib/client-files";

const clientId = process.argv[2];
if (!clientId) {
  console.error("Usage: pnpm build:client <clientId>");
  process.exit(1);
}

const { errors } = validateClient(clientId);
if (errors.length > 0) {
  console.error(`Invalid client "${clientId}":\n  ${errors.join("\n  ")}`);
  process.exit(1);
}

const report = generateRegistries(clientId);
for (const m of [...report.features, ...report.providers]) {
  const name = "key" in m ? `feature ${m.key}` : `provider ${m.category}=${m.type}`;
  console.warn(`  ${name}: ${m.included ? "included" : "NOT IMPLEMENTED, skipped"}`);
}

// Next does not clear the previous standalone output, which would hide or fake the bundle check.
// (.next/dev is left alone so a running dev server is not disturbed.)
fs.rmSync(path.join(ROOT, "apps/web/.next/standalone"), { recursive: true, force: true });

// Direct next build (not turbo) so the git-ignored generated registry is never served from a stale cache.
const build = spawnSync("pnpm", ["--filter", "@tringplay/web", "exec", "next", "build"], {
  cwd: ROOT,
  stdio: "inherit",
});
if (build.status !== 0) process.exit(build.status ?? 1);

const result = analyzeBundle(clientId);
console.warn(
  `\nBundle check for ${clientId} (client JS ${(result.jsBytes / 1024).toFixed(0)} KiB)`,
);
for (const c of result.checks) {
  console.warn(`  ${c.ok ? "✓" : "✗"} ${c.name}: expected ${c.expected}, found ${c.actual}`);
}
process.exit(result.ok ? 0 : 1);
