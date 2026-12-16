import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import type { Socket } from 'socket.io-client'
import { getMessages, sendMessage } from '../chatApi'
import type { Message } from '../chatApi'
import { censorProfanity } from './profanity'

const messagesKey = (token: string) => ['chat', token, 'messages'] as const

export function removeChannelMessages(queryClient: QueryClient, token: string, channelId: string) {
  const queryKey = messagesKey(token)
  const fetching = queryClient.getQueryState(queryKey)?.fetchStatus === 'fetching'
  if (fetching) {
    void queryClient.cancelQueries({ queryKey })
  }
  queryClient.setQueryData<Message[]>(queryKey, (history) =>
    history?.filter((message) => message.channelId !== channelId))
  if (fetching || !queryClient.getQueryData(queryKey)) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

function cacheMessage(queryClient: QueryClient, token: string, message: Message) {
  const queryKey = messagesKey(token)
  const fetching = queryClient.getQueryState(queryKey)?.fetchStatus === 'fetching'

  // An in-flight history response may have been produced before this message arrived.
  if (fetching) {
    void queryClient.cancelQueries({ queryKey })
  }

  queryClient.setQueryData<Message[]>(queryKey, (history) => (
    history && !history.some(({ id }) => id === message.id) ? [...history, message] : history
  ))

  if (fetching || !queryClient.getQueryData(queryKey)) {
    void queryClient.invalidateQueries({ queryKey })
  }
}

export function useChatMessages(socket: Socket, token: string) {
  const queryClient = useQueryClient()
  const subscribeConnection = useCallback((callback: () => void) => {
    socket.on('connect', callback)
    socket.on('disconnect', callback)
    return () => {
      socket.off('connect', callback)
      socket.off('disconnect', callback)
    }
  }, [socket])
  const connected = useSyncExternalStore(subscribeConnection, () => socket.connected)

  const messages = useQuery({
    queryKey: messagesKey(token),
    queryFn: ({ signal }) => getMessages(token, signal),
    retry: 1,
  })

  useEffect(() => {
    const handleConnect = () => {
      const queryKey = messagesKey(token)
      void queryClient.cancelQueries({ queryKey })
      void queryClient.invalidateQueries({ queryKey })
    }
    const handleMessage = (message: Message) => cacheMessage(queryClient, token, message)

    socket.on('connect', handleConnect)
    socket.on('newMessage', handleMessage)

    return () => {
      socket.off('connect', handleConnect)
      socket.off('newMessage', handleMessage)
    }
  }, [queryClient, socket, token])

  return { messages, connected }
}

export function useSendMessage(token: string, channelId: string, username: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: string) => sendMessage(token, { body: censorProfanity(body), channelId, username }),
    networkMode: 'always',
    retry: false,
    onSuccess: (message) => cacheMessage(queryClient, token, message),
  })
}
