import { getContentCatalog } from '@tringplay/core'
import type { Category } from '@/constants/catalog'
import { loadShowcaseClients } from '../../../../showcase-host/clients'
import type { CardVariant, HeroVariant } from '@/features/visual-builder/types/config'
import type { Template, TemplateSeed } from '../types'

/** Editorial category per sample client (the config itself has no category). */
const CATEGORY: Record<string, Category> = { 'client-c': 'Kids', 'client-d': 'Sports', 'client-e': 'Movies', 'client-f': 'News' }

/** The template's own name, describing its look; a client added later falls back to its brand name. */
const NAME: Record<string, string> = { 'app-config': 'Classic', 'client-b': 'Spotlight', 'client-c': 'Playhouse', 'client-d': 'Arena', 'client-e': 'Marquee', 'client-f': 'Newsroom' }

const HERO: Record<string, HeroVariant> = { cinematic: 'full', 'fade-left': 'split', thumbnails: 'carousel', peek: 'carousel', editorial: 'minimal', tilt: 'split' }
const px = (rem: string | undefined) => (rem?.endsWith('rem') ? Math.round(parseFloat(rem) * 16) : undefined)

/** The builder's own model is simpler than the real config (one hero, rails), so each real section maps to its closest rail card. */
function cardFor(type: string, display: string | undefined): CardVariant {
  if (display === 'portrait') return 'portrait'
  if (type === 'channels') return 'live'
  if (type === 'top10' || display === 'mosaic' || display === 'headlines') return 'featured'
  if (type === 'topics' || type === 'podcast' || type === 'podcast-square') return 'square'
  return 'landscape'
}

/** One template per sample client in `clients/`, built from its real config, so the card shows the real look. */
export const CLIENT_TEMPLATES: Template[] = loadShowcaseClients().map((config) => {
  const { client, theme, features } = config
  const kinds = new Set(getContentCatalog(config).map((c) => c.kind))
  const col = theme.colors
  const seed: TemplateSeed = {
    theme: {
      primary: col.primary, buttonBg: col.primary, secondary: col.secondary, background: col.background, surface: col.card,
      text: col.foreground, textMuted: col['muted-foreground'], buttonText: col['primary-foreground'], border: col.border,
      error: col.destructive, warning: col.warning, radius: px(theme.radius),
    },
    navLabels: [...config.navigation.items].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((i) => i.label),
    hero: { title: client.hero.slides[0]?.title ?? client.brand.name, description: client.hero.slides[0]?.summary ?? '', variant: HERO[client.hero.layout] ?? 'full', primaryLabel: client.hero.slides[0]?.primary, secondaryLabel: client.hero.slides[0]?.secondary },
    rails: client.sections.filter((s) => s.type !== 'ad').map((s) => ({ title: s.title || s.id, card: cardFor(s.type, s.display) })),
    detailsLayout: client.details.video.layout,
  }
  return {
  seed,
  id: client.id,
  clientId: client.id,
  name: NAME[client.id] ?? client.brand.name,
  category: CATEGORY[client.id] ?? 'General Entertainment',
  description: `${(client.brand.tagline || 'Sample client').replace(/[.\s]+$/, '')}. ${client.hero.layout} hero, ${client.ui.header} header, ${client.ui.card} cards.`,
  sections: client.sections.map((s) => s.title || s.id),
  features: Object.entries(features).filter(([, on]) => on).map(([key]) => key),
  accent: theme.colors.primary ?? '#6d5efc',
  pages: ['home' as const, ...(['video', 'live', 'podcast'] as const).filter((k) => kinds.has(k))],
  }
})
