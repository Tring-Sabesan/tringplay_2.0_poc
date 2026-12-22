import { componentDef } from '@/features/visual-builder/data/components'
import { newBlock, uid } from '@/features/visual-builder/data/defaultConfig'
import type { BlockComponent, BlockSection, ClientConfig, DetailsLayout } from '@/features/visual-builder/types/config'
import type { JsonObject, JsonValue } from '../types'

const obj = (v: JsonValue | undefined): JsonObject | undefined => (v && typeof v === 'object' && !Array.isArray(v) ? v : undefined)
const str = (v: JsonValue | undefined): string | undefined => (typeof v === 'string' ? v : undefined)
const COMPONENTS = new Set(['hero', 'rail', 'top10', 'channels', 'collection', 'schedule', 'podcast-square', 'topics', 'ad'])

export type WebKind = 'template' | 'content' | 'theme' | 'navigation'

/** Tells which apps/web file a pasted object is. */
export function detectWebFile(json: JsonObject): WebKind | null {
  if ('schema_version' in json) return null
  if ('components' in json || 'details_page' in json || (Array.isArray(json.sections) && !('brand' in json))) return 'template'
  if ('brand' in json || (Array.isArray(json.sections) && 'id' in json)) return 'content'
  if ('colors' in json) return 'theme'
  if (Array.isArray(json.items)) return 'navigation'
  return null
}

/** Applies one pasted apps/web file (template, content, theme or navigation JSON) to the draft. */
export function applyWebFile(base: ClientConfig, json: JsonObject): { config: ClientConfig; kind: WebKind; notes: string[] } | { error: string } {
  const kind = detectWebFile(json)
  if (!kind) return { error: 'This is not a template.json, content.json, theme.json or navigation.json.' }
  const notes: string[] = []
  const config: ClientConfig = JSON.parse(JSON.stringify(base)) as ClientConfig

  if (kind === 'template') {
    const comps = obj(json.components) ?? {}
    const header = str(obj(comps.header)?.variant)
    if (header) config.header.look = header
    const footer = obj(comps.footer)
    if (footer) {
      config.footer.look = str(footer.variant) ?? config.footer.look
      if (typeof footer.visible === 'boolean') config.footer.visible = footer.visible
    }
    const looks = { card: str(obj(comps.cards)?.variant), rail: str(obj(comps.rail)?.variant), heading: str(obj(comps.heading)?.variant), top10: str(obj(comps.top10)?.variant) }

    const blocks: BlockSection[] = []
    const heroLayout = str(obj(comps.hero_section)?.layout)
    if (heroLayout) blocks.push({ ...newBlock('hero'), look: heroLayout })
    for (const raw of Array.isArray(json.sections) ? json.sections : []) {
      const s = obj(raw)
      const type = str(s?.type)
      if (!s || !type || !COMPONENTS.has(type)) {
        if (type) notes.push(`Skipped "${type}": the builder has no such component.`)
        continue
      }
      if (type === 'hero') continue
      const b = newBlock(type as BlockComponent)
      b.id = str(s.id) ?? uid()
      b.visible = s.enabled !== false
      b.look = type === 'ad' ? (s.tone === 'solid' ? 'solid' : (str(s.layout) ?? b.look)) : (str(s.display) ?? b.look)
      const knobs = componentDef(b.component).knobs as readonly string[]
      for (const k of ['card', 'rail', 'heading', 'top10'] as const) if (knobs.includes(k) && looks[k]) b[k] = looks[k]
      blocks.push(b)
    }
    if (blocks.length) config.home.sections = blocks
    const video = str(obj(obj(json.details_page)?.video)?.layout)
    if (video) config.details.layout = (video === 'sidebar' ? 'classic' : video) as DetailsLayout
  }

  if (kind === 'content') {
    const titles = new Map((Array.isArray(json.sections) ? json.sections : []).map((x) => [str(obj(x)?.id), str(obj(x)?.title)] as const))
    config.home.sections = config.home.sections.map((s) => {
      const t = titles.get(s.id)
      return t ? { ...s, title: t } : s
    })
    const name = str(obj(json.brand)?.name)
    if (name) config.header.logoText = name
    notes.push('Section titles and the brand name were applied; items are not edited here.')
  }

  if (kind === 'theme') {
    const c = obj(json.colors) ?? {}
    const t = config.theme
    t.background = str(c.background) ?? t.background
    t.text = str(c.foreground) ?? t.text
    t.surface = str(c.card) ?? t.surface
    t.textMuted = str(c['muted-foreground']) ?? t.textMuted
    t.primary = str(c.primary) ?? t.primary
    t.buttonText = str(c['primary-foreground']) ?? t.buttonText
    t.error = str(c.destructive) ?? t.error
    t.warning = str(c.warning) ?? t.warning
    t.border = str(c.border) ?? t.border
    const r = str(json.radius)
    if (r?.endsWith('rem')) t.radius = Math.round(parseFloat(r) * 16)
  }

  if (kind === 'navigation') {
    const items = (json.items as JsonValue[]).flatMap((i) => {
      const label = str(obj(i)?.label)
      return label ? [{ id: uid(), label, visible: true }] : []
    })
    if (items.length) config.header.items = items.slice(0, 3)
    if (items.length > 3) notes.push('The header keeps three links; the rest were left out.')
  }
  return { config, kind, notes }
}
