import { createStore } from 'zustand'
import { persist } from 'zustand/middleware'

export interface AuthState {
  token: string | null
  username: string | null
  setSession: (token: string, username: string) => void
  clearSession: () => void
}

export const createAuthStore = () => createStore<AuthState>()(
  persist(
    (set) => ({
      token: null,
      username: null,
      setSession: (token, username) => set({ token, username }),
      clearSession: () => set({ token: null, username: null }),
    }),
    {
      name: 'auth',
      partialize: ({ token, username }) => ({ token, username }),
    },
  ),
)
