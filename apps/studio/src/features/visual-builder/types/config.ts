export type HeroVariant = 'full' | 'split' | 'carousel' | 'banner' | 'minimal'
export type CardVariant = 'landscape' | 'portrait' | 'square' | 'rounded' | 'featured' | 'live' | 'continue' | 'compact'
export type Align = 'left' | 'center' | 'right'

export interface HeroSection {
  id: string; kind: 'hero'; title: string; visible: boolean
  variant: HeroVariant; description: string; align: Align; height: number; overlay: number
  showDescription: boolean; showButtons: boolean; primaryLabel: string; secondaryLabel: string
}
export interface RailSection {
  id: string; kind: 'rail'; title: string; visible: boolean
  card: CardVariant; radius: number; gap: number
  showTitle: boolean; showMeta: boolean; showBadge: boolean; hoverZoom: boolean
}
/** A component of the TringPlay showcase (hero layout, rail, top 10, ad ...) placed on the page. `look` is its layout, display or style keyword. */
export type BlockComponent = 'hero' | 'rail' | 'top10' | 'channels' | 'collection' | 'schedule' | 'podcast-square' | 'topics' | 'ad'
export interface BlockSection {
  id: string; kind: 'block'; title: string; visible: boolean
  component: BlockComponent; look: string
  /** Look keywords that apply to this block only (UI_STYLES keys). Unset means the classic look. */
  card?: string; rail?: string; heading?: string; top10?: string
  /** Which of the sample client's content sections it shows (a content.json section id). Unset: picked by order. */
  source?: string
}
export type Section = HeroSection | RailSection | BlockSection
export type SectionPatch = Partial<Omit<HeroSection, 'kind'>> & Partial<Omit<RailSection, 'kind'>> & Partial<Omit<BlockSection, 'kind' | 'component'>>

export interface NavItem { id: string; label: string; visible: boolean }
export interface HeaderConfig { look: string; logoText: string; logoSize: number; background: string; sticky: boolean; items: NavItem[] }

export interface PageElement { id: string; label: string; visible: boolean; fontSize: number; weight: number; color: string | null; spacing: number }
/** `classic` and `immersive` are the builder's own names; the rest are the TringPlay details layouts. */
export type DetailsLayout = 'classic' | 'immersive' | 'stacked' | 'sidebar' | 'backdrop' | 'cinematic' | 'split' | 'editorial'
export interface FooterConfig { visible: boolean; look: string }
export type InfoPlacement = 'overlay' | 'below'

import type { SettingValue } from '@/features/configuration/types'

export type ShadowLevel = 'none' | 'soft' | 'medium' | 'strong'
export interface ThemeConfig {
  primary: string; secondary: string; accent: string; background: string; surface: string
  text: string; textMuted: string; buttonBg: string; buttonText: string; border: string
  success: string; warning: string; error: string; neutral: string[]
  headingFont: string; bodyFont: string; fontSize: number; fontWeight: number; lineHeight: number; letterSpacing: number
  radius: number; shadow: ShadowLevel; cardGradient: boolean; buttonGradient: boolean; overlayOpacity: number; spacing: number
}

export interface ClientConfig {
  id: string
  theme: ThemeConfig
  header: HeaderConfig
  home: { sections: Section[] }
  footer: FooterConfig
  details: { layout: DetailsLayout; elements: PageElement[] }
  player: { background: string; infoPlacement: InfoPlacement; elements: PageElement[] }
  settings: Record<string, SettingValue>
  platformOverrides: Record<string, Record<string, SettingValue>>
}

export type PageKey = 'home' | 'details' | 'player'
export type Selection =
  | { kind: 'section'; id: string }
  | { kind: 'header' }
  | { kind: 'footer' }
  | { kind: 'nav'; id: string }
  | { kind: 'element'; page: 'details' | 'player'; id: string }
  | null
export const sameSelection = (a: Selection, b: Selection): boolean =>
  JSON.stringify(a) === JSON.stringify(b)
