import { clientConfigSchema, type ClientConfig } from '@tringplay/schemas'

const FILES = ['content', 'template', 'features', 'providers', 'theme', 'navigation'] as const

/** Raw JSON of every vendored sample client: { 'client-a': { content, template, ... } }. */
const modules = import.meta.glob('../../../clients/*/*.json', { eager: true, import: 'default' }) as Record<string, unknown>

function rawClients(): Record<string, Record<string, unknown>> {
  const out: Record<string, Record<string, unknown>> = {}
  for (const [path, json] of Object.entries(modules)) {
    const m = /clients\/([^/]+)\/([^/]+)\.json$/.exec(path)
    if (m) (out[m[1]!] ??= {})[m[2]!] = json
  }
  return out
}

export function sampleClientRaw(): Record<string, unknown> {
  const all = rawClients()
  return all['client-a'] ?? Object.values(all)[0] ?? {}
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
