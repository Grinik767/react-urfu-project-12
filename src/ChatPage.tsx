import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import { getChannels, getMessages, sendMessage } from './chatApi'
import { useChatStore } from './chatStore'

interface ChatPageProps {
  socket: Socket
  token: string
}

interface MessageFormProps {
  channelId: string
  token: string
  username: string
}

const messagesKey = (token: string) => ['chat', token, 'messages'] as const

function MessageForm({ channelId, token, username }: MessageFormProps) {
  const [draft, setDraft] = useState('')
  const queryClient = useQueryClient()
  const mutation = useMutation({
    mutationFn: (body: string) => sendMessage(token, { body, channelId, username }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: messagesKey(token) }),
  })

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body || mutation.isPending) {
      return
    }

    mutation.mutate(body, { onSuccess: () => setDraft('') })
  }

  return (
    <form className="message-form" onSubmit={handleSubmit}>
      <label htmlFor="message">Новое сообщение</label>
      <div className="message-controls">
        <input
          id="message"
          name="body"
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
          disabled={mutation.isPending}
        />
        <button type="submit" disabled={!draft.trim() || mutation.isPending}>
          Отправить
        </button>
      </div>
      {mutation.isError && <p className="form-error" role="alert">Не удалось отправить сообщение.</p>}
    </form>
  )
}

export default function ChatPage({ socket, token }: ChatPageProps) {
  const [connected, setConnected] = useState(socket.connected)
  const username = useAuthStore((state) => state.username)
  const selectedChannelId = useChatStore((state) => state.selectedChannelId)
  const selectChannel = useChatStore((state) => state.selectChannel)

  const channels = useQuery({
    queryKey: ['chat', token, 'channels'],
    queryFn: ({ signal }) => getChannels(token, signal),
    retry: 1,
  })
  const messages = useQuery({
    queryKey: messagesKey(token),
    queryFn: ({ signal }) => getMessages(token, signal),
    retry: 1,
  })

  useEffect(() => {
    const updateConnection = () => setConnected(socket.connected)

    socket.on('connect', updateConnection)
    socket.on('disconnect', updateConnection)
    updateConnection()

    return () => {
      socket.off('connect', updateConnection)
      socket.off('disconnect', updateConnection)
    }
  }, [socket])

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
        <p role="status">{connected ? 'Сервер подключён' : 'Ожидание подключения к серверу'}</p>
      </header>

      {hasError && (
        <div className="chat-notice">
          <p role="alert">Не удалось загрузить данные чата.</p>
          <button type="button" onClick={retry}>Повторить</button>
        </div>
      )}

      <div className="chat-layout">
        <aside className="channels" aria-labelledby="channels-title">
          <h2 id="channels-title">Каналы</h2>
          {channels.isPending && <p role="status">Загрузка каналов…</p>}
          {channels.data?.length === 0 && <p>Каналов пока нет.</p>}
          <ul>
            {channels.data?.map(({ id, name }) => (
              <li key={id}>
                <button
                  type="button"
                  aria-pressed={id === activeChannel?.id}
                  onClick={() => selectChannel(id)}
                >
                  # {name}
                </button>
              </li>
            ))}
          </ul>
        </aside>

        {activeChannel && (
          <section className="conversation" aria-labelledby="channel-title">
            <h2 id="channel-title"># {activeChannel.name}</h2>
            <div className="messages">
              {messages.isPending && <p role="status">Загрузка сообщений…</p>}
              {channelMessages?.length === 0 && <p>В этом канале пока нет сообщений.</p>}
              {channelMessages && channelMessages.length > 0 && (
                <ul aria-label="Сообщения">
                  {channelMessages.map(({ id, username, body }) => (
                    <li key={id}><strong>{username}</strong> {body}</li>
                  ))}
                </ul>
              )}
            </div>
            {username
              ? <MessageForm key={activeChannel.id} channelId={activeChannel.id} token={token} username={username} />
              : <p><Link to="/login">Войдите снова</Link>, чтобы отправлять сообщения.</p>
            }
          </section>
        )}
      </div>
    </section>
  )
}
