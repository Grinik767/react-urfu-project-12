import { Box, Button, Group, Stack, Text, TextInput } from '@mantine/core'
import { useState } from 'react'
import type { FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useSendMessage } from './messageQueries'

interface MessageFormProps {
  channelId: string
  token: string
  username: string
  online: boolean
}

export default function MessageForm({ channelId, token, username, online }: MessageFormProps) {
  const { t } = useTranslation()
  const [draft, setDraft] = useState('')
  const mutation = useSendMessage(token, channelId, username)

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const body = draft.trim()
    if (!body || !online || mutation.isPending) {
      return
    }

    mutation.mutate(body, { onSuccess: () => setDraft('') })
  }

  return (
    <Box component="form" onSubmit={handleSubmit}>
      <Stack gap="xs" p="sm">
        <Group gap="xs" align="end" wrap="nowrap">
          <TextInput
            id="message"
            label={t('messages.newMessage')}
            flex={1}
            miw={0}
            name="body"
            value={draft}
            onChange={(event) => setDraft(event.currentTarget.value)}
            disabled={mutation.isPending}
          />
          <Button type="submit" loading={mutation.isPending} disabled={!draft.trim() || !online}>
            {t(mutation.isPending ? 'messages.sending' : 'messages.send')}
          </Button>
        </Group>
        {mutation.isError && <Text size="sm" c="red" role="alert">{t('messages.sendFailed')}</Text>}
      </Stack>
    </Box>
  )
}
