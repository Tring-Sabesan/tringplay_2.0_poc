import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { authService, type AdminUser } from '@/features/auth/services/authService'

interface AuthState {
  user: AdminUser | null
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => void
}

/** Kept in localStorage so a tab opened from Studio (the visual builder) is still signed in. */
export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      signIn: async (email, password) => {
        const user = await authService.signIn(email, password)
        set({ user })
      },
      signOut: () => set({ user: null }),
    }),
    { name: 'tp-session', storage: createJSONStorage(() => localStorage) },
  ),
)
