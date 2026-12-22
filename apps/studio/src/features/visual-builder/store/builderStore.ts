import { create } from 'zustand'
import type { SettingValue } from '@/features/configuration/types'
import type { ClientConfig, PageElement, PageKey, Section, SectionPatch, Selection, NavItem, ThemeConfig, HeaderConfig, FooterConfig } from '../types/config'

interface BuilderState {
  clientId: string | null
  config: ClientConfig | null
  savedSnapshot: string | null
  past: ClientConfig[]
  future: ClientConfig[]
  page: PageKey
  selection: Selection
  lastGroup: { key: string; t: number } | null
  load: (config: ClientConfig) => void
  setPage: (p: PageKey) => void
  select: (s: Selection) => void
  commit: (fn: (c: ClientConfig) => ClientConfig, group?: string) => void
  undo: () => void
  redo: () => void
  markSaved: () => void
  patchSection: (id: string, patch: SectionPatch) => void
  setSections: (s: Section[]) => void
  patchHeader: (patch: Partial<HeaderConfig>) => void
  patchFooter: (patch: Partial<FooterConfig>) => void
  patchNav: (id: string, patch: Partial<NavItem>) => void
  setNav: (items: NavItem[]) => void
  patchTheme: (patch: Partial<ThemeConfig>) => void
  patchElement: (page: 'details' | 'player', id: string, patch: Partial<PageElement>) => void
  setElements: (page: 'details' | 'player', els: PageElement[]) => void
  setSetting: (key: string, value: SettingValue) => void
  setOverride: (platform: string, key: string, value: SettingValue | undefined) => void
  replaceConfig: (config: ClientConfig) => void
  reset: () => void
}

export const useBuilderStore = create<BuilderState>()((set, get) => ({
  clientId: null, config: null, savedSnapshot: null, past: [], future: [], page: 'home', selection: null, lastGroup: null,
  load: (config) => set({ clientId: config.id, config, savedSnapshot: JSON.stringify(config), past: [], future: [], selection: null, page: 'home', lastGroup: null }),
  setPage: (page) => set({ page, selection: null }),
  select: (selection) => set({ selection }),
  commit: (fn, group) => set((s) => {
    if (!s.config) return s
    const now = Date.now()
    const coalesce = !!group && s.lastGroup?.key === group && now - s.lastGroup.t < 1000
    return { config: fn(s.config), past: coalesce ? s.past : [...s.past.slice(-49), s.config], future: [], lastGroup: group ? { key: group, t: now } : null }
  }),
  undo: () => set((s) => {
    const prev = s.past[s.past.length - 1]
    return prev && s.config ? { config: prev, past: s.past.slice(0, -1), future: [s.config, ...s.future], lastGroup: null } : s
  }),
  redo: () => set((s) => {
    const nxt = s.future[0]
    return nxt && s.config ? { config: nxt, past: [...s.past, s.config], future: s.future.slice(1), lastGroup: null } : s
  }),
  markSaved: () => set((s) => ({ savedSnapshot: JSON.stringify(s.config) })),
  patchSection: (id, patch) => get().commit((c) => ({ ...c, home: { sections: c.home.sections.map((x) => (x.id === id ? ({ ...x, ...patch } as Section) : x)) } }), `sec:${id}:${Object.keys(patch).join()}`),
  setSections: (sections) => get().commit((c) => ({ ...c, home: { sections } })),
  patchHeader: (patch) => get().commit((c) => ({ ...c, header: { ...c.header, ...patch } }), `hdr:${Object.keys(patch).join()}`),
  patchFooter: (patch) => get().commit((c) => ({ ...c, footer: { ...c.footer, ...patch } }), `ftr:${Object.keys(patch).join()}`),
  patchNav: (id, patch) => get().commit((c) => ({ ...c, header: { ...c.header, items: c.header.items.map((i) => (i.id === id ? { ...i, ...patch } : i)) } }), `nav:${id}:${Object.keys(patch).join()}`),
  setNav: (items) => get().commit((c) => ({ ...c, header: { ...c.header, items } })),
  patchTheme: (patch) => get().commit((c) => ({ ...c, theme: { ...c.theme, ...patch } }), `theme:${Object.keys(patch).join()}`),
  patchElement: (page, id, patch) => get().commit((c) => ({ ...c, [page]: { ...c[page], elements: c[page].elements.map((e) => (e.id === id ? { ...e, ...patch } : e)) } }), `el:${page}:${id}:${Object.keys(patch).join()}`),
  setElements: (page, elements) => get().commit((c) => ({ ...c, [page]: { ...c[page], elements } })),
  setSetting: (key, value) => get().commit((c) => ({ ...c, settings: { ...c.settings, [key]: value } }), `set:${key}`),
  setOverride: (platform, key, value) => get().commit((c) => {
    const cur = { ...(c.platformOverrides[platform] ?? {}) }
    if (value === undefined) delete cur[key]; else cur[key] = value
    return { ...c, platformOverrides: { ...c.platformOverrides, [platform]: cur } }
  }, `ov:${platform}:${key}`),
  replaceConfig: (config) => get().commit(() => config),
  reset: () => set({ clientId: null, config: null, savedSnapshot: null, past: [], future: [], selection: null }),
}))
