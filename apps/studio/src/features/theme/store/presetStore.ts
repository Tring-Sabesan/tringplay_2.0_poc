import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeConfig } from '@/features/visual-builder/types/config'

export interface ThemePreset { id: string; name: string; theme: Partial<ThemeConfig>; builtin?: boolean }
export const BUILTIN_PRESETS: ThemePreset[] = [
  { id: 'midnight', name: 'Midnight', builtin: true, theme: { primary: '#6d5efc', buttonBg: '#6d5efc', background: '#0b0b10', surface: '#16161d', text: '#f5f5f7', border: '#2a2a33' } },
  { id: 'daylight', name: 'Daylight', builtin: true, theme: { primary: '#2563eb', buttonBg: '#2563eb', background: '#ffffff', surface: '#f4f4f5', text: '#18181b', textMuted: '#71717a', border: '#e4e4e7' } },
  { id: 'sunset', name: 'Sunset', builtin: true, theme: { primary: '#f97316', buttonBg: '#f97316', secondary: '#ec4899', background: '#140a08', surface: '#201210', text: '#fff7ed', border: '#3a211b' } },
  { id: 'forest', name: 'Forest', builtin: true, theme: { primary: '#22c55e', buttonBg: '#16a34a', background: '#07120b', surface: '#0f1d14', text: '#ecfdf5', border: '#1d3326' } },
]
interface PresetState { custom: ThemePreset[]; add: (name: string, theme: ThemeConfig) => void; remove: (id: string) => void }
export const usePresetStore = create<PresetState>()(persist((set) => ({
  custom: [],
  add: (name, theme) => set((s) => ({ custom: [...s.custom, { id: `p-${Date.now()}`, name, theme: structuredClone(theme) }] })),
  remove: (id) => set((s) => ({ custom: s.custom.filter((p) => p.id !== id) })),
}), { name: 'tp-theme-presets' }))
