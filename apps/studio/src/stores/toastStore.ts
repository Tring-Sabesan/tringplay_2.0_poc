import { create } from 'zustand'

export interface Toast { id: number; message: string; tone: 'success' | 'error' | 'info' }
interface ToastState { toasts: Toast[]; push: (message: string, tone?: Toast['tone']) => void; dismiss: (id: number) => void }
let n = 0
export const useToastStore = create<ToastState>()((set, get) => ({
  toasts: [],
  push: (message, tone = 'success') => {
    const id = ++n
    set((s) => ({ toasts: [...s.toasts, { id, message, tone }] }))
    setTimeout(() => get().dismiss(id), 4500)
  },
  dismiss: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
export const toast = (message: string, tone?: Toast['tone']) => useToastStore.getState().push(message, tone)
