import { create } from 'zustand'

interface ChatState {
  selectedChannelId: string | null
  selectChannel: (id: string) => void
}

export const useChatStore = create<ChatState>()((set) => ({
  selectedChannelId: null,
  selectChannel: (selectedChannelId) => set({ selectedChannelId }),
}))
