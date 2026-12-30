import fs from "node:fs";
import path from "node:path";

import { clientConfigSchema, type ClientConfig } from "@tringplay/schemas";

const FILES = ["content", "template", "features", "providers", "theme", "navigation"] as const;

/** Walks up from the working directory to the repo root (the folder with `clients/`). */
function repoRoot(): string {
  let dir = process.cwd();
  for (let i = 0; i < 6; i += 1) {
    if (
      fs.existsSync(path.join(dir, "clients")) &&
      fs.existsSync(path.join(dir, "pnpm-workspace.yaml"))
    ) {
      return dir;
    }
    dir = path.dirname(dir);
  }
  throw new Error("Design showcase: could not find the repository root.");
}

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

/**
 * Every sample client, parsed with the production schema. Read from disk at request time instead of
 * imported, so the other clients' JSON never enters a bundle. Dev-only (the showcase routes 404 in
 * production builds).
 */
export function loadShowcaseClients(): ClientConfig[] {
  const clientsDir = path.join(repoRoot(), "clients");
  const configs: ClientConfig[] = [];
  const dirs = [
    path.join(repoRoot(), "config/app-config"),
    ...fs
      .readdirSync(clientsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(clientsDir, entry.name)),
  ];
  for (const dir of dirs) {
    try {
      const raw = Object.fromEntries(
        FILES.map((name) => [name, readJson(path.join(dir, `${name}.json`))]),
      );
      configs.push(clientConfigSchema.parse(raw));
    } catch (error) {
      console.warn(`Design showcase: skipped ${dir}`, error);
    }
  }
  return configs.sort((a, b) => a.client.id.localeCompare(b.client.id));
}
