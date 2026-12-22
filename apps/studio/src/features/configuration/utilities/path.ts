import type { JsonObject, JsonValue } from '../types'

export function setPath(obj: JsonObject, path: string, value: JsonValue): void {
  const parts = path.split('.')
  let cur = obj
  for (const p of parts.slice(0, -1)) {
    const next = cur[p]
    if (typeof next === 'object' && next !== null && !Array.isArray(next)) cur = next
    else {
      const created: JsonObject = {}
      cur[p] = created
      cur = created
    }
  }
  cur[parts[parts.length - 1]] = value
}

export function getPath(obj: JsonObject, path: string): JsonValue | undefined {
  let cur: JsonValue | undefined = obj
  for (const p of path.split('.')) {
    if (typeof cur !== 'object' || cur === null || Array.isArray(cur)) return undefined
    cur = cur[p]
  }
  return cur
}

/** Flattens to dotted leaf paths. Arrays are treated as leaves. */
export function flatten(value: JsonValue, prefix = '', out: Record<string, JsonValue> = {}): Record<string, JsonValue> {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    const keys = Object.keys(value)
    if (keys.length === 0 && prefix) out[prefix] = value
    for (const k of keys) flatten(value[k], prefix ? `${prefix}.${k}` : k, out)
  } else out[prefix] = value
  return out
}

export const snake = (s: string) => s.replace(/[A-Z]/g, (m) => `_${m.toLowerCase()}`)
