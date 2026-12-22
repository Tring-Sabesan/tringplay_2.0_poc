export interface AdminUser { id: string; name: string; email: string; role: 'admin' }

export interface AuthService {
  signIn(email: string, password: string): Promise<AdminUser>
  requestPasswordReset(email: string): Promise<void>
}

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Mock implementation. Swap for an HTTP-backed service when the Node backend exists. */
export const authService: AuthService = {
  async signIn(email, password) {
    await delay(700)
    if (email.toLowerCase() !== 'admin@tringplay.com' || password !== 'admin123') {
      throw new Error('Invalid email or password.')
    }
    return { id: 'u1', name: 'Admin', email, role: 'admin' }
  },
  async requestPasswordReset() { await delay(600) },
}
