import type { ComposeLayout } from '@showcase/types'
import type { TemplateLayout } from '@/features/templates/types'
import type { Selection } from '@/features/visual-builder/types/config'

/** The builder's own detail layout names map to the TringPlay ones. */
const DETAILS: Record<string, string> = { classic: 'sidebar', immersive: 'cinematic' }

/** What the compose preview draws: the draft's components, header, footer and theme, in the names the TringPlay components use. */
export function toComposeLayout(config: TemplateLayout, page: 'home' | 'details', selection: Selection, content: string): ComposeLayout {
  const t = config.theme
  const selectedId = selection?.kind === 'section' ? selection.id : selection?.kind === 'header' ? '__header' : selection?.kind === 'footer' ? '__footer' : undefined
  return {
    content,
    colors: {
      background: t.background, foreground: t.text, card: t.surface, 'card-foreground': t.text,
      secondary: t.surface, 'secondary-foreground': t.text, 'muted-foreground': t.textMuted,
      primary: t.primary, 'primary-foreground': t.buttonText, destructive: t.error, 'destructive-foreground': '#ffffff',
      warning: t.warning, 'warning-foreground': '#1a1300', border: t.border, ring: t.primary,
    },
    radius: `${t.radius / 16}rem`,
    page,
    header: { look: config.header.look, logoText: config.header.logoText, nav: config.header.items.filter((i) => i.visible).map((i) => i.label) },
    blocks: config.home.sections.flatMap((s) => s.kind === 'block'
      ? [{ id: s.id, component: s.component, variant: s.look, title: s.title, visible: s.visible, card: s.card, rail: s.rail, heading: s.heading, top10: s.top10, source: s.source }]
      : []),
    footer: config.footer,
    background: 'classic',
    detailsLayout: DETAILS[config.details.layout] ?? config.details.layout,
    selectedId,
  }
}
