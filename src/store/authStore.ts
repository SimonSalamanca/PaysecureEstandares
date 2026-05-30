import { create } from 'zustand'
import { setAuthToken, getAuthToken } from '@/api/client'

export interface AuthUser {
  id: string
  email: string
  role: string
  userRole: string
  preferredCurrency: string
}

interface AuthState {
  user: AuthUser | null
  token: string | null
  loading: boolean
  error: string | null
  login: (email: string, password: string) => Promise<boolean>
  register: (email: string, password: string, userRole: string, preferredCurrency: string) => Promise<boolean>
  logout: () => void
  init: () => void
}

export const useAuthStore = create<AuthState>()((set) => ({
  user: null,
  token: null,
  loading: false,
  error: null,

  login: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { login } = await import('@/api/auth')
      const res = await login(email, password)
      set({ user: res.user, token: res.token, loading: false })
      return true
    } catch (err: any) {
      set({
        error: err.message ?? 'Error al iniciar sesión',
        loading: false,
      })
      return false
    }
  },

  register: async (email, password, userRole, preferredCurrency) => {
    set({ loading: true, error: null })
    try {
      const res = await import('@/api/auth').then(m =>
        m.register(email, password, userRole, preferredCurrency)
      )
      set({ user: res.user, token: res.token, loading: false })
      return true
    } catch (err: any) {
      set({
        error: err.message ?? 'Error al registrarse',
        loading: false,
      })
      return false
    }
  },

  logout: () => {
    setAuthToken(null)
    set({ user: null, token: null, error: null })
  },

  init: () => {
    const token = getAuthToken()
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        set({
          user: {
            id: payload.id,
            email: payload.email,
            role: payload.role,
            userRole: payload.userRole ?? 'Turista',
            preferredCurrency: payload.preferredCurrency ?? 'USD',
          },
          token,
        })
      } catch {
        setAuthToken(null)
      }
    }
  },
}))