import { Image as ImageIcon, LayoutGrid, ListOrdered, Megaphone, Mic, Radio, Rows3, Tags, CalendarDays, type LucideIcon } from 'lucide-react'
import { UI_STYLES } from '@tringplay/constants'
import type { BlockComponent } from '../types/config'

export type LookKey = 'card' | 'rail' | 'heading' | 'top10'
export interface ComponentDef {
  id: BlockComponent; label: string; blurb: string; icon: LucideIcon
  /** What `look` means for this component, and its choices. */
  lookLabel: string; looks: readonly string[]
  /** Extra looks that can be set for this block only. */
  knobs: readonly LookKey[]
}

/** The components of the showcase a page can be built from. Keywords come from the TringPlay constants, so a new look shows up here by itself. */
export const COMPONENTS: readonly ComponentDef[] = [
  { id: 'hero', label: 'Hero', blurb: 'Full-width feature with slides', icon: ImageIcon, lookLabel: 'Hero layout', looks: ['cinematic', 'fade-left', 'thumbnails', 'peek', 'editorial', 'tilt'], knobs: [] },
  { id: 'rail', label: 'Rail', blurb: 'A row of cards', icon: Rows3, lookLabel: 'Display', looks: ['default', 'portrait', 'mosaic', 'headlines'], knobs: ['card', 'rail', 'heading'] },
  { id: 'top10', label: 'Top 10', blurb: 'Ranked titles', icon: ListOrdered, lookLabel: 'Display', looks: ['default', 'list'], knobs: ['top10', 'card', 'heading'] },
  { id: 'channels', label: 'Channels', blurb: 'Live channels', icon: Radio, lookLabel: 'Display', looks: ['default'], knobs: ['card', 'heading'] },
  { id: 'collection', label: 'Collection', blurb: 'A grid of titles', icon: LayoutGrid, lookLabel: 'Display', looks: ['default'], knobs: ['card', 'heading'] },
  { id: 'schedule', label: 'Schedule', blurb: 'TV guide strip', icon: CalendarDays, lookLabel: 'Display', looks: ['default'], knobs: ['heading'] },
  { id: 'podcast-square', label: 'Podcasts', blurb: 'Square audio cards', icon: Mic, lookLabel: 'Display', looks: ['default', 'wave'], knobs: ['card', 'heading'] },
  { id: 'topics', label: 'Topics', blurb: 'Topic chips', icon: Tags, lookLabel: 'Display', looks: ['default'], knobs: ['heading'] },
  { id: 'ad', label: 'Promo', blurb: 'Banner, card or solid block', icon: Megaphone, lookLabel: 'Style', looks: ['banner', 'card', 'solid'], knobs: [] },
]
export const componentDef = (id: BlockComponent): ComponentDef => COMPONENTS.find((c) => c.id === id) ?? COMPONENTS[0]!

export const LOOK_LABEL: Record<LookKey, string> = { card: 'Card look', rail: 'Rail look', heading: 'Heading look', top10: 'Top 10 look' }
export const LOOK_OPTIONS = (k: LookKey): readonly string[] => UI_STYLES[k]
export const HEADER_LOOKS: readonly string[] = UI_STYLES.header
export const FOOTER_LOOKS: readonly string[] = UI_STYLES.footer
