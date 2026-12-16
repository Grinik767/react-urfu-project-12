import { useTranslation } from 'react-i18next'
import type { Message } from '../chatApi'
import { censorProfanity } from './profanity'

interface MessageListProps {
  messages: Message[] | undefined
  isLoading: boolean
}

export default function MessageList({ messages, isLoading }: MessageListProps) {
  const { t } = useTranslation()

  return (
    <div className="messages">
      {isLoading && <p role="status">{t('messages.loading')}</p>}
      {messages?.length === 0 && <p>{t('messages.empty')}</p>}
      {messages && messages.length > 0 && (
        <ul aria-label={t('messages.title')}>
          {messages.map(({ id, username, body }) => (
            <li key={id}><strong>{username}</strong> {censorProfanity(body)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
