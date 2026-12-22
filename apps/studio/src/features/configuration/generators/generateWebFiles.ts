import type { BlockSection, ClientConfig } from '@/features/visual-builder/types/config'
import { componentDef } from '@/features/visual-builder/data/components'
import type { JsonObject, JsonValue } from '../types'

/** The builder's own detail layout names map to the TringPlay ones. */
const DETAILS: Record<string, string> = { classic: 'sidebar', immersive: 'cinematic' }
const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
const compact = (o: Record<string, JsonValue | undefined>): JsonObject => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as JsonObject

export const WEB_FILES = ['template.json', 'content.json', 'theme.json', 'navigation.json'] as const
export type WebFileName = (typeof WEB_FILES)[number]

/**
 * The files apps/web reads for a client (`clients/<id>/*.json`), built from the builder's draft:
 * `template.json` is HOW (looks, section order, details layout), `content.json` is WHAT (a skeleton
 * of the sections: titles only, items come from the client's own catalogue or provider).
 */
export function generateWebFiles(config: ClientConfig, brandName: string): Record<WebFileName, JsonObject> {
  const blocks = config.home.sections.filter((s): s is BlockSection => s.kind === 'block' && s.visible)
  const first = (key: 'card' | 'rail' | 'heading' | 'top10'): { variant: string } | undefined => {
    const v = blocks.find((b) => b[key])?.[key]
    return v ? { variant: v } : undefined
  }
  const hero = blocks.find((b) => b.component === 'hero')
  const sectionBlocks = blocks.filter((b) => b.component !== 'hero')
  const t = config.theme

  const components = compact({
    header: { variant: config.header.look },
    cards: first('card'),
    rail: first('rail'),
    heading: first('heading'),
    top10: first('top10'),
    footer: { variant: config.footer.look, visible: config.footer.visible },
    hero_section: hero ? { layout: hero.look } : undefined
  })

  const sections = sectionBlocks.map((b, i) => {
    const id = `${b.component}-${i + 1}`
    const base: JsonObject = { id, type: b.component }
    if (b.component === 'ad') return b.look === 'solid' ? { ...base, tone: 'solid' } : { ...base, layout: b.look }
    return b.look && b.look !== 'default' ? { ...base, display: b.look } : base
  })

  const layout = DETAILS[config.details.layout] ?? config.details.layout
  const template: JsonObject = {
    components,
    sections,
    details_page: { video: { layout }, live: { layout }, podcast: { layout } }
  }

  const content: JsonObject = {
    id: config.id,
    brand: { name: brandName || config.header.logoText },
    sections: sectionBlocks.map((b, i) => ({
      id: sections[i]!.id as string,
      type: b.component,
      title: b.title || componentDef(b.component).label,
      items: []
    }))
  }

  const theme: JsonObject = {
    colors: {
      background: t.background,
      foreground: t.text,
      card: t.surface,
      'card-foreground': t.text,
      secondary: t.surface,
      'secondary-foreground': t.text,
      'muted-foreground': t.textMuted,
      primary: t.primary,
      'primary-foreground': t.buttonText,
      destructive: t.error,
      'destructive-foreground': '#ffffff',
      warning: t.warning,
      'warning-foreground': '#1a1300',
      border: t.border,
      ring: t.primary
    },
    radius: `${t.radius / 16}rem`
  }

  const navigation: JsonObject = {
    items: config.header.items
      .filter((i) => i.visible)
      .map((i, n) => ({
        id: slug(i.label),
        label: i.label,
        href: n === 0 ? '/home' : `/${slug(i.label)}`,
        order: n + 1
      }))
  }
  return {
    'template.json': template,
    'content.json': content,
    'theme.json': theme,
    'navigation.json': navigation
  }
}
