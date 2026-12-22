import type { Category } from '@/constants/catalog'

export type ClientStatus = 'active' | 'inactive'
export type ConfigState = 'draft' | 'published'

export interface Client {
  id: string
  name: string
  logo: string | null
  description: string
  website: string
  contactEmail: string
  platforms: string[]
  category: Category
  mediaProvider: string
  authProvider: string
  extraProviders: string[]
  /** Feature flags chosen at onboarding (feature_flags.* keys), applied over provider-derived defaults. */
  features?: Record<string, boolean>
  templateId: string | null
  status: ClientStatus
  version: string
  configState: ConfigState
  updatedAt: string
  color: string
}
export type NewClient = Omit<Client, 'version' | 'configState' | 'updatedAt' | 'color' | 'status'>
