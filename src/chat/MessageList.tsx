import type { Message } from '../chatApi'

interface MessageListProps {
  messages: Message[] | undefined
  isLoading: boolean
}

export default function MessageList({ messages, isLoading }: MessageListProps) {
  return (
    <div className="messages">
      {isLoading && <p role="status">Загрузка сообщений…</p>}
      {messages?.length === 0 && <p>В этом канале пока нет сообщений.</p>}
      {messages && messages.length > 0 && (
        <ul aria-label="Сообщения">
          {messages.map(({ id, username, body }) => (
            <li key={id}><strong>{username}</strong> {body}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
