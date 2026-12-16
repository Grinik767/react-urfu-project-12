import { createStore } from 'zustand'

export type ChannelModal = { type: 'add' } | { type: 'rename' | 'remove'; channelId: string }

export interface ChatState {
  selectedChannelId: string | null
  modal: ChannelModal | null
  selectChannel: (id: string | null) => void
  setModal: (modal: ChannelModal | null) => void
  resetChat: () => void
}

export const createChatStore = () => createStore<ChatState>()((set) => ({
  selectedChannelId: null,
  modal: null,
  selectChannel: (selectedChannelId) => set({ selectedChannelId }),
  setModal: (modal) => set({ modal }),
  resetChat: () => set({ selectedChannelId: null, modal: null }),
}))
