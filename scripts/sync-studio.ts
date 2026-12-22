// Copies what TringPlay Studio needs to render the real components into the Studio repo, so Studio does not depend on this
// repository at build or run time. Usage: pnpm sync:studio [studioDir]   (default: STUDIO_DIR, else ../tringplay-studio)
//
// Written into the Studio repo (the target folders are emptied first, so deletions here propagate):
//   vendor/tringplay/packages/<name>   components, constants, core, helpers, hooks, schemas, types, utilities
//   vendor/tringplay/showcase          apps/web/src/showcase (without load-clients.ts, which reads the disk)
//   vendor/tringplay/clients/<id>      the six JSON files of every sample client
//   vendor/tringplay/globals.css       apps/web globals.css, with the two web-only lines rewritten
//   vendor/tringplay/SYNC.json         source commit and file count
//   public/tringplay                   clients' images and the placeholder (video clips are left out)
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { ROOT } from "./lib/client-files";

const PACKAGES = [
  "components",
  "constants",
  "core",
  "helpers",
  "hooks",
  "schemas",
  "types",
  "utilities",
] as const;
const CLIENT_FILES = ["content", "template", "features", "providers", "theme", "navigation"];
const CODE = /\.(ts|tsx|json|css)$/;
const MEDIA = /\.(mp4|webm|mov)$/i;

const studio = path.resolve(
  process.argv[2] ?? process.env.STUDIO_DIR ?? path.join(ROOT, "../tringplay-studio"),
);
if (!fs.existsSync(path.join(studio, "package.json"))) {
  console.error(
    `sync-studio: "${studio}" is not the Studio repo (no package.json). Pass its path.`,
  );
  process.exit(1);
}
const vendor = path.join(studio, "vendor/tringplay");
let files = 0;

function copyTree(from: string, to: string, keep: (name: string) => boolean) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) copyTree(src, dest, keep);
    else if (keep(entry.name)) {
      fs.copyFileSync(src, dest);
      files += 1;
    }
  }
}

fs.rmSync(vendor, { recursive: true, force: true });
fs.rmSync(path.join(studio, "public/tringplay"), { recursive: true, force: true });

for (const name of PACKAGES) {
  copyTree(
    path.join(ROOT, "packages", name),
    path.join(vendor, "packages", name),
    (f) => CODE.test(f) && f !== "package.json",
  );
}

copyTree(
  path.join(ROOT, "apps/web/src/showcase"),
  path.join(vendor, "showcase"),
  (f) => CODE.test(f) && f !== "load-clients.ts",
);

for (const entry of fs.readdirSync(path.join(ROOT, "clients"), { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const dir = path.join(ROOT, "clients", entry.name);
  if (!CLIENT_FILES.every((n) => fs.existsSync(path.join(dir, `${n}.json`)))) continue;
  fs.mkdirSync(path.join(vendor, "clients", entry.name), { recursive: true });
  for (const n of CLIENT_FILES) {
    fs.copyFileSync(
      path.join(dir, `${n}.json`),
      path.join(vendor, "clients", entry.name, `${n}.json`),
    );
    files += 1;
  }
}

// The web app imports shadcn's stylesheet and scans ../../../../packages; neither exists in Studio.
const css = fs
  .readFileSync(path.join(ROOT, "apps/web/src/app/globals.css"), "utf8")
  .replace(/^@import "shadcn\/tailwind\.css";\n/m, "")
  .replace('@source "../../../../packages";', '@source "./packages";\n@source "./showcase";');
fs.writeFileSync(path.join(vendor, "globals.css"), css);
files += 1;

const publicDir = path.join(ROOT, "apps/web/public");
copyTree(
  path.join(publicDir, "clients"),
  path.join(studio, "public/tringplay/clients"),
  (f) => !MEDIA.test(f),
);
fs.copyFileSync(
  path.join(publicDir, "placeholder-card.svg"),
  (fs.mkdirSync(path.join(studio, "public/tringplay"), { recursive: true }),
  path.join(studio, "public/tringplay/placeholder-card.svg")),
);

let commit = "unknown";
try {
  commit = execSync("git rev-parse --short HEAD", { cwd: ROOT }).toString().trim();
} catch {
  // not a git checkout
}
fs.writeFileSync(
  path.join(vendor, "SYNC.json"),
  `${JSON.stringify({ source: "tringplay-web-v2", commit, files }, null, 2)}\n`,
);
console.warn(
  `sync-studio: ${files} files from ${commit} -> ${path.relative(process.cwd(), studio) || studio}`,
);
