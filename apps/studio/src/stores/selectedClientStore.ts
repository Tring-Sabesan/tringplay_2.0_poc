import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface S { clientId: string | null; select: (id: string) => void }
export const useSelectedClient = create<S>()(persist((set) => ({ clientId: null, select: (clientId) => set({ clientId }) }), { name: 'tp-selected-client' }))
