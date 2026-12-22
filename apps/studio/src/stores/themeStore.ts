import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type Mode = 'light' | 'dark'
interface ThemeState { mode: Mode; toggle: () => void }

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({ mode: 'dark', toggle: () => set((s) => ({ mode: s.mode === 'dark' ? 'light' : 'dark' })) }),
    { name: 'tp-theme' },
  ),
)
