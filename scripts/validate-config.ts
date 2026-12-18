// Validates clients/<id>/*.json against the Zod schemas. Usage: pnpm validate:config [clientId]
import { isPlaceholder, listClientIds, readRawClient, validateClient } from "./lib/client-files";

const ids = process.argv[2] ? [process.argv[2]] : listClientIds();
let failed = false;

for (const id of ids) {
  let placeholder = false;
  try {
    placeholder = isPlaceholder(readRawClient(id));
  } catch {
    // reported by validateClient below
  }
  if (placeholder) {
    console.warn(`- ${id}: placeholder (empty content.json), skipped`);
    continue;
  }
  const { errors } = validateClient(id);
  if (errors.length === 0) {
    console.warn(`✓ ${id}`);
  } else {
    failed = true;
    console.error(`✗ ${id}`);
    for (const e of errors) console.error(`    ${e}`);
  }
}

process.exit(failed ? 1 : 0);
