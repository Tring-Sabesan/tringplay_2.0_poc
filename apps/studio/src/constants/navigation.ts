import { Shapes, LayoutDashboard, Users, LayoutTemplate, Eye, Paintbrush, ToggleLeft, Plug, MonitorSmartphone, SlidersHorizontal, Braces, History, Rocket, UserCog, Settings, Home, type LucideIcon } from 'lucide-react'

export interface NavItem { to: string; label: string; icon: LucideIcon }
export interface NavGroup { label: string; items: NavItem[] }

/** Global navigation. Per-client modules live in the client workspace, not here. */
export const NAV_GROUPS: NavGroup[] = [
  { label: 'Workspace', items: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/clients', label: 'Clients', icon: Users },
    { to: '/templates', label: 'Templates', icon: LayoutTemplate },
    { to: '/design-showcase', label: 'Design showcase', icon: Shapes },
  ] },
  { label: 'System', items: [
    { to: '/users', label: 'Team', icon: UserCog },
    { to: '/settings', label: 'Settings', icon: Settings },
  ] },
]

export interface ClientModule { slug: string; label: string; icon: LucideIcon; group: 'Build' | 'Configure' | 'Release' }
/** Modules inside a client workspace (route: /c/:clientId/:slug). */
export const CLIENT_MODULES: ClientModule[] = [
  { slug: 'overview', label: 'Overview', icon: Home, group: 'Build' },
  { slug: 'builder', label: 'Visual Builder', icon: Eye, group: 'Build' },
  { slug: 'theme', label: 'Theme & Branding', icon: Paintbrush, group: 'Build' },
  { slug: 'features', label: 'Features', icon: ToggleLeft, group: 'Configure' },
  { slug: 'providers', label: 'Providers', icon: Plug, group: 'Configure' },
  { slug: 'platforms', label: 'Platforms', icon: MonitorSmartphone, group: 'Configure' },
  { slug: 'general', label: 'General', icon: SlidersHorizontal, group: 'Configure' },
  { slug: 'json', label: 'JSON', icon: Braces, group: 'Release' },
  { slug: 'versions', label: 'Versions', icon: History, group: 'Release' },
  { slug: 'publish-history', label: 'Publishing', icon: Rocket, group: 'Release' },
]
