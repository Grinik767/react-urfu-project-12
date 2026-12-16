import { notifications } from '@mantine/notifications'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import type { Socket } from 'socket.io-client'
import { useAppStores } from '../appStores'
import { addChannel, getChannels, removeChannel, renameChannel } from '../chatApi'
import type { Channel } from '../chatApi'
import { removeChannelMessages } from './messageQueries'

const channelsKey = (token: string) => ['chat', token, 'channels'] as const

function refreshChannels(queryClient: QueryClient, token: string) {
  const queryKey = channelsKey(token)
  void queryClient.cancelQueries({ queryKey })
  return queryClient.invalidateQueries({ queryKey })
}

function handleRemoval(queryClient: QueryClient, token: string, id: string) {
  const queryKey = channelsKey(token)
  void queryClient.cancelQueries({ queryKey })
  queryClient.setQueryData<Channel[]>(queryKey, (channels) =>
    channels?.filter((channel) => channel.id !== id))
  removeChannelMessages(queryClient, token, id)
  return queryClient.invalidateQueries({ queryKey })
}

export function useChatChannels(socket: Socket, token: string) {
  const queryClient = useQueryClient()
  const channels = useQuery({
    queryKey: channelsKey(token),
    queryFn: ({ signal }) => getChannels(token, signal),
    retry: 1,
  })

  useEffect(() => {
    const refresh = () => { void refreshChannels(queryClient, token) }
    const remove = ({ id }: Pick<Channel, 'id'>) => { void handleRemoval(queryClient, token, id) }

    socket.on('connect', refresh)
    socket.on('newChannel', refresh)
    socket.on('renameChannel', refresh)
    socket.on('removeChannel', remove)
    return () => {
      socket.off('connect', refresh)
      socket.off('newChannel', refresh)
      socket.off('renameChannel', refresh)
      socket.off('removeChannel', remove)
    }
  }, [queryClient, socket, token])

  return channels
}

type ChannelChange = { type: 'add'; name: string }
  | { type: 'rename'; channel: Channel; name: string }
  | { type: 'remove'; channel: Channel }

export function useChangeChannel(token: string) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { auth, chat, notifications: notificationStore } = useAppStores()

  return useMutation({
    mutationFn: async (change: ChannelChange) => {
      if (change.type === 'add') {
        return addChannel(token, change.name)
      }
      if (!change.channel.removable) {
        throw new Error('This channel cannot be changed')
      }
      if (change.type === 'rename') {
        return renameChannel(token, change.channel.id, change.name)
      }
      await removeChannel(token, change.channel.id)
      return null
    },
    networkMode: 'always',
    retry: false,
    onSuccess: (channel, change) => {
      if (auth.getState().token !== token) return

      notifications.show({
        message: t(`notifications.channels.${change.type}`),
        color: 'green',
        role: 'status',
        closeButtonProps: { 'aria-label': t('actions.close') },
      }, notificationStore)

      if (change.type === 'remove') {
        return handleRemoval(queryClient, token, change.channel.id)
      }

      if (change.type === 'add' && channel) {
        const queryKey = channelsKey(token)
        void queryClient.cancelQueries({ queryKey })
        queryClient.setQueryData<Channel[]>(queryKey, (channels) =>
          channels?.some(({ id }) => id === channel.id) ? channels : [...(channels ?? []), channel])
        chat.getState().selectChannel(channel.id)
      }

      return refreshChannels(queryClient, token)
    },
    onError: () => { void refreshChannels(queryClient, token) },
  })
}
