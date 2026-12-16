import { List, ScrollArea, Text } from '@mantine/core'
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
    <ScrollArea flex={1} mih={0} type="auto" offsetScrollbars>
      {isLoading && <Text p="md" c="dimmed" role="status">{t('messages.loading')}</Text>}
      {messages?.length === 0 && <Text p="md" c="dimmed">{t('messages.empty')}</Text>}
      {messages && messages.length > 0 && (
        <List role="list" aria-label={t('messages.title')} listStyleType="none" spacing="xs" p="md">
          {messages.map(({ id, username, body }) => (
            <List.Item key={id}>
              <Text span inherit fw={700}>{username}</Text> {censorProfanity(body)}
            </List.Item>
          ))}
        </List>
      )}
    </ScrollArea>
  )
}
