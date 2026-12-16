import { onlineManager, useQuery } from '@tanstack/react-query'
import { useSyncExternalStore } from 'react'
import { Link } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import ChannelList from './chat/ChannelList'
import MessageForm from './chat/MessageForm'
import MessageList from './chat/MessageList'
import { useChatMessages } from './chat/messageQueries'
import { getChannels } from './chatApi'
import { useChatStore } from './chatStore'

interface ChatPageProps {
  socket: Socket
  token: string
}

const subscribeOnline = (callback: () => void) => onlineManager.subscribe(callback)
const getOnline = () => onlineManager.isOnline()

export default function ChatPage({ socket, token }: ChatPageProps) {
  const online = useSyncExternalStore(subscribeOnline, getOnline)
  const username = useAuthStore((state) => state.username)
  const selectedChannelId = useChatStore((state) => state.selectedChannelId)
  const selectChannel = useChatStore((state) => state.selectChannel)

  const channels = useQuery({
    queryKey: ['chat', token, 'channels'],
    queryFn: ({ signal }) => getChannels(token, signal),
    retry: 1,
  })
  const { messages, connected } = useChatMessages(socket, token)

  let connectionStatus = 'Подключаемся к чату…'
  if (!online) {
    connectionStatus = 'Нет подключения к интернету'
  } else if (connected) {
    connectionStatus = 'Сервер подключён'
  }

  const activeChannel = channels.data?.find(({ id }) => id === selectedChannelId)
    ?? channels.data?.find(({ name }) => name === 'general')
    ?? channels.data?.[0]
  const channelMessages = messages.data?.filter(({ channelId }) => channelId === activeChannel?.id)
  const hasError = channels.isError || messages.isError

  const retry = () => {
    if (channels.isError) {
      void channels.refetch()
    }
    if (messages.isError) {
      void messages.refetch()
    }
  }

  return (
    <section className="chat" aria-labelledby="chat-title">
      <header className="chat-header">
        <h1 id="chat-title">Чат Хекслета</h1>
        <p role="status">{connectionStatus}</p>
      </header>

      {hasError && (
        <div className="chat-notice">
          <p role="alert">Не удалось загрузить данные чата.</p>
          <button type="button" onClick={retry}>Повторить</button>
        </div>
      )}

      <div className="chat-layout">
        <ChannelList
          channels={channels.data}
          activeChannelId={activeChannel?.id}
          isLoading={channels.isPending}
          onSelect={selectChannel}
        />

        {activeChannel && (
          <section className="conversation" aria-labelledby="channel-title">
            <h2 id="channel-title"># {activeChannel.name}</h2>
            <MessageList messages={channelMessages} isLoading={messages.isPending} />
            {username ? (
              <MessageForm
                key={activeChannel.id}
                channelId={activeChannel.id}
                token={token}
                username={username}
                online={online}
              />
            ) : <p><Link to="/login">Войдите снова</Link>, чтобы отправлять сообщения.</p>}
          </section>
        )}
      </div>
    </section>
  )
}
