import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { TEMPLATES } from '../data/templates'
import type { Template } from '../types'

interface TemplateState {
  custom: Template[]
  all: () => Template[]
  upsert: (t: Template) => void
  remove: (id: string) => void
  duplicate: (id: string) => void
}
export const useTemplateStore = create<TemplateState>()(
  persist(
    (set, get) => ({
      custom: [],
      all: () => [...TEMPLATES, ...get().custom],
      upsert: (t) => set((s) => ({ custom: s.custom.some((c) => c.id === t.id) ? s.custom.map((c) => (c.id === t.id ? t : c)) : [...s.custom, t] })),
      remove: (id) => set((s) => ({ custom: s.custom.filter((c) => c.id !== id) })),
      duplicate: (id) => {
        const src = get().all().find((t) => t.id === id)
        if (src) set((s) => ({ custom: [...s.custom, { ...src, id: `${src.id}-copy-${Math.random().toString(36).slice(2, 6)}`, name: `${src.name} (copy)`, sections: [...src.sections], features: [...src.features] }] }))
      },
    }),
    { name: 'tp-templates', partialize: (s) => ({ custom: s.custom }) },
  ),
)
