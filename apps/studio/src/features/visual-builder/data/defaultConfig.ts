import type { Client } from '@/features/clients/types/client'
import { useTemplateStore } from '@/features/templates/store/templateStore'
import { defaultSettings } from '@/features/configuration/schemas'
import { PLATFORM_DEFS, platformIdFromLabel } from '@/features/configuration/schemas/platformSchema'
import type { SettingValue } from '@/features/configuration/types'
import type { TemplateSeed } from '@/features/templates/types'
import type { BlockComponent, BlockSection, CardVariant, ClientConfig, HeroSection, PageElement, RailSection, Section, ThemeConfig } from '../types/config'
import { componentDef } from './components'

export const uid = () => Math.random().toString(36).slice(2, 10)

export const newHero = (title = 'Featured'): HeroSection => ({
  id: uid(), kind: 'hero', title, visible: true, variant: 'full',
  description: 'Stream the stories everyone is talking about, anywhere, anytime.',
  align: 'left', height: 340, overlay: 60, showDescription: true, showButtons: true, primaryLabel: 'Watch Now', secondaryLabel: 'More Info',
})
export const newRail = (title = 'Trending Now', card: CardVariant = 'landscape'): RailSection => ({
  id: uid(), kind: 'rail', title, visible: true, card, radius: 8, gap: 12, showTitle: true, showMeta: true, showBadge: true, hoverZoom: true,
})

export const newBlock = (component: BlockComponent): BlockSection => {
  const def = componentDef(component)
  // An empty title means "use the content's own title".
  return { id: uid(), kind: 'block', title: '', visible: true, component, look: def.looks[0]! }
}

const cardFor = (name: string): CardVariant => {
  const n = name.toLowerCase()
  if (/live|scoreboard/.test(n)) return 'live'
  if (/continue/.test(n)) return 'continue'
  if (/genre|categor|topic/.test(n)) return 'square'
  if (/artist/.test(n)) return 'rounded'
  if (/featured|top rated|recommended/.test(n)) return 'portrait'
  return 'landscape'
}

const el = (id: string, label: string, fontSize = 14, weight = 400, visible = true): PageElement => ({ id, label, visible, fontSize, weight, color: null, spacing: 10 })

export const DEFAULT_THEME: ThemeConfig = {
  primary: '#6d5efc', secondary: '#2dd4bf', accent: '#f59e0b', background: '#0b0b10', surface: '#16161d',
  text: '#f5f5f7', textMuted: '#9a9aa5', buttonBg: '#6d5efc', buttonText: '#ffffff', border: '#2a2a33',
  success: '#22c55e', warning: '#f59e0b', error: '#ef4444', neutral: ['#fafafa', '#d4d4d8', '#a1a1aa', '#52525b', '#27272a', '#09090b'],
  headingFont: 'Inter', bodyFont: 'Inter', fontSize: 14, fontWeight: 400, lineHeight: 1.5, letterSpacing: 0,
  radius: 8, shadow: 'soft', cardGradient: false, buttonGradient: false, overlayOpacity: 60, spacing: 12,
}

const definedOnly = <T extends object>(o: T | undefined): Partial<T> => Object.fromEntries(Object.entries(o ?? {}).filter(([, v]) => v !== undefined)) as Partial<T>

export function initialSettings(client: Client): Record<string, SettingValue> {
  const has = (...ids: string[]) => ids.some((i) => client.extraProviders.includes(i))
  return defaultSettings({
    'common.media_provider': client.mediaProvider,
    'common.authentication_type': client.authProvider,
    'common.is_client_active': client.status === 'active',
    'common.support_email': client.contactEmail,
    'feature_flags.is_advertising_enabled': has('google_ima', 'freewheel'),
    'feature_flags.is_subscription_enabled': has('inplayer_sub', 'cleeng_sub'),
    'feature_flags.is_analytics_enabled': has('ga', 'adobe', 'appsflyer'),
    'analytics.google_analytics_enabled': has('ga'),
    'analytics.adobe_enabled': has('adobe'),
    'analytics.appsflyer_enabled': has('appsflyer'),
    ...(client.features ?? {}),
  })
}

/** Merges a stored config with current defaults so older saves gain newly added keys. */
/** The header keeps a short menu: three links. */
const MAX_NAV = 3

export function normalizeConfig(client: Client, saved: ClientConfig): ClientConfig {
  const base = buildInitialConfig(client)
  return {
    ...base, ...saved,
    theme: { ...base.theme, ...saved.theme },
    header: { ...base.header, ...saved.header, items: (saved.header?.items ?? base.header.items).slice(0, MAX_NAV) },
    footer: { ...base.footer, ...saved.footer },
    settings: { ...base.settings, ...saved.settings },
    platformOverrides: { ...base.platformOverrides, ...saved.platformOverrides },
  }
}

/** Hero + rails derived from a template's section names, or from a sample client's real sections when it has a seed. */
export const templateSections = (names: string[] | undefined, heroTitle: string, seed?: TemplateSeed): Section[] => {
  if (seed) {
    const { hero, rails } = seed
    return [
      { ...newHero(hero.title || heroTitle), variant: hero.variant, description: hero.description || newHero().description, primaryLabel: hero.primaryLabel ?? 'Watch Now', secondaryLabel: hero.secondaryLabel ?? 'More Info' },
      ...rails.map((r) => newRail(r.title, r.card)),
    ]
  }
  return [newHero(heroTitle), ...(names ?? ['Trending Now']).filter((s) => !/^hero$|breaking banner/i.test(s)).map((s) => newRail(s, cardFor(s)))]
}

export function buildInitialConfig(client: Client): ClientConfig {
  const tpl = useTemplateStore.getState().all().find((t) => t.id === client.templateId)
  const config: ClientConfig = {
    id: client.id,
    theme: { ...DEFAULT_THEME, primary: tpl?.accent ?? client.color, buttonBg: tpl?.accent ?? client.color, ...definedOnly(tpl?.seed?.theme) },
    header: {
      look: 'classic', logoText: client.name, logoSize: 18, background: tpl?.seed?.theme.background ?? '#0b0b10', sticky: true,
      items: (tpl?.seed?.navLabels ?? ['Home', 'Movies', 'Shows', 'Live', 'My List']).slice(0, MAX_NAV).map((label) => ({ id: uid(), label, visible: true })),
    },
    // One flexible template: the page starts empty and the user adds components from the showcase.
    home: { sections: [] },
    footer: { visible: true, look: 'classic' },
    details: {
      layout: tpl?.seed?.detailsLayout ?? 'sidebar',
      elements: [
        el('poster', 'Poster image'), el('title', 'Title', 32, 700), el('genre', 'Genre'), el('year', 'Release year'), el('duration', 'Duration'), el('rating', 'Rating'),
        el('description', 'Description', 15), el('cast', 'Cast & crew', 13), el('watch', 'Watch Now', 14, 600), el('subscribe', 'Subscribe', 14, 600), el('watchlist', 'Add to Watchlist', 14, 500),
        el('related', 'Related content', 18, 600), el('recommended', 'Recommended content', 18, 600),
      ],
    },
    settings: initialSettings(client),
    platformOverrides: Object.fromEntries(PLATFORM_DEFS.filter((p) => !client.platforms.some((l) => platformIdFromLabel(l) === p.id)).map((p) => [p.id, { is_active: false }])),
    player: {
      background: '#000000', infoPlacement: 'overlay',
      elements: [el('back', 'Back button'), el('title', 'Video title', 22, 700), el('description', 'Description', 14), el('prev', 'Previous episode'), el('next', 'Next episode'), el('episodes', 'Episode list', 14, 500), el('related', 'Related content', 16, 600)],
    },
  }
  if (!tpl?.layout) return config
  // A template built from components: the client gets its own copy, under its own name.
  const layout = structuredClone(tpl.layout)
  return { ...config, ...layout, header: { ...layout.header, logoText: client.name } }
}
