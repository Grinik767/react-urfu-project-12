import { createNotificationsStore } from '@mantine/notifications'
import { createContext, useContext } from 'react'
import { useStore } from 'zustand'
import { createAuthStore, type AuthState } from './authStore'
import { createChatStore, type ChatState } from './chatStore'

export function createAppStores() {
  return {
    auth: createAuthStore(),
    chat: createChatStore(),
    notifications: createNotificationsStore(),
  }
}

export const AppStoresContext = createContext<ReturnType<typeof createAppStores> | null>(null)

export function useAppStores() {
  const stores = useContext(AppStoresContext)
  if (!stores) throw new Error('App stores provider is missing')
  return stores
}

export function useAuthStore<T>(selector: (state: AuthState) => T) {
  return useStore(useAppStores().auth, selector)
}

export function useChatStore<T>(selector: (state: ChatState) => T) {
  return useStore(useAppStores().chat, selector)
}
