import fs from "node:fs";
import path from "node:path";

import { clientConfigSchema, type ClientConfig } from "@tringplay/schemas";

export const ROOT = path.resolve(import.meta.dirname, "../..");
export const CLIENTS_DIR = path.join(ROOT, "clients");
const FILES = ["content", "template", "features", "providers", "theme", "navigation"] as const;

export function listClientIds(): string[] {
  return fs
    .readdirSync(CLIENTS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
}

type RawClient = Record<(typeof FILES)[number], unknown>;

function readJson(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

export function readRawClient(id: string): RawClient {
  const dir = path.join(CLIENTS_DIR, id);
  const out: Partial<RawClient> = {};
  for (const name of FILES) {
    const file = path.join(dir, `${name}.json`);
    if (!fs.existsSync(file)) throw new Error(`clients/${id}/${name}.json is missing`);
    out[name] = readJson(file);
  }
  return out as RawClient;
}

/** A client folder whose content.json is still `{}` is a scaffold, not a real client. */
export function isPlaceholder(raw: RawClient): boolean {
  const c = raw.content;
  return typeof c === "object" && c !== null && Object.keys(c).length === 0;
}

export type ValidationResult = { id: string; errors: string[]; config?: ClientConfig };

export function validateClient(id: string): ValidationResult {
  const errors: string[] = [];
  let raw: RawClient;
  try {
    raw = readRawClient(id);
  } catch (e) {
    return { id, errors: [e instanceof Error ? e.message : String(e)] };
  }
  const parsed = clientConfigSchema.safeParse(raw);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      errors.push(`${issue.path.join(".") || "(root)"}: ${issue.message}`);
    }
    return { id, errors };
  }
  const config = parsed.data;
  if (config.client.id !== id)
    errors.push(`client.id "${config.client.id}" must equal folder "${id}"`);

  if (config.client.settings.sections.includes("account") && !config.features.authentication) {
    errors.push(
      'settings.sections includes "account" but the authentication feature is not enabled',
    );
  }

  // Every image path must exist under apps/web/public.
  const images = new Set<string>();
  const collect = (value: unknown) => {
    if (
      typeof value === "string" &&
      value.startsWith("/") &&
      /\.(jpe?g|png|webp|avif|svg)$/i.test(value)
    ) {
      images.add(value);
    } else if (Array.isArray(value)) value.forEach(collect);
    else if (typeof value === "object" && value !== null) Object.values(value).forEach(collect);
  };
  collect(config.client);
  for (const img of images) {
    if (!fs.existsSync(path.join(ROOT, "apps/web/public", img))) {
      errors.push(`image not found: apps/web/public${img}`);
    }
  }
  return { id, errors, config };
}
