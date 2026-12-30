import { clientConfigSchema, type ClientConfig } from '@tringplay/schemas'

const FILES = ['content', 'template', 'features', 'providers', 'theme', 'navigation'] as const

/** Raw JSON of every vendored sample client: { 'app-config': { content, template, ... } }. */
const modules = import.meta.glob(['../../../config/app-config/*.json', '../../../clients/*/*.json'], { eager: true, import: 'default' }) as Record<string, unknown>

function rawClients(): Record<string, Record<string, unknown>> {
  const out: Record<string, Record<string, unknown>> = {}
  for (const [path, json] of Object.entries(modules)) {
    const m = /(?:clients\/([^/]+)|config\/(app-config))\/([^/]+)\.json$/.exec(path)
    if (m) (out[(m[1] ?? m[2])!] ??= {})[m[3]!] = json
  }
  return out
}

export function sampleClientRaw(): Record<string, unknown> {
  const all = rawClients()
  return all['app-config'] ?? Object.values(all)[0] ?? {}
}

/** Every sample client parsed with the production schema, like the web app's `loadShowcaseClients`. */
export function loadShowcaseClients(): ClientConfig[] {
  const clients: ClientConfig[] = []
  for (const [id, raw] of Object.entries(rawClients())) {
    if (!FILES.every((f) => f in raw)) continue
    const parsed = clientConfigSchema.safeParse(raw)
    if (parsed.success) clients.push(parsed.data)
    else console.warn(`Design showcase: skipped ${id}`, parsed.error)
  }
  return clients.sort((a, b) => a.client.id.localeCompare(b.client.id))
}
