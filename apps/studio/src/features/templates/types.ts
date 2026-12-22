import type { Category } from '@/constants/catalog'
import type { CardVariant, ClientConfig, DetailsLayout, HeroVariant, ThemeConfig } from '@/features/visual-builder/types/config'

/** What a template built from components keeps: the parts of a page a client receives. */
export type TemplateLayout = Pick<ClientConfig, 'theme' | 'header' | 'home' | 'footer' | 'details'>

export interface Template {
  id: string
  name: string
  category: Category
  description: string
  sections: string[]
  features: string[]
  accent: string
  /** A sample client of the monorepo: its live home page is the thumbnail and preview. */
  clientId?: string
  /** Pages that can be explored for a sample client: home plus the details kinds it has content for. */
  pages?: ('home' | 'video' | 'live' | 'podcast')[]
  /** What the visual builder starts from, taken from the sample client's own config. */
  seed?: TemplateSeed
  /** Set for templates assembled in the template builder. */
  layout?: TemplateLayout
}

export interface TemplateSeed {
  theme: Partial<ThemeConfig>
  navLabels: string[]
  hero: { title: string; description: string; variant: HeroVariant; primaryLabel?: string; secondaryLabel?: string }
  rails: { title: string; card: CardVariant }[]
  detailsLayout: DetailsLayout
}
