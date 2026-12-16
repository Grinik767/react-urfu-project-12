import { useState } from 'react'
import type { FormEvent } from 'react'
import { useSendMessage } from './messageQueries'

interface MessageFormProps {
  channelId: string
  token: string
  username: string
  online: boolean
}

export default function MessageForm({ channelId, token, username, online }: MessageFormProps) {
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
        <button type="submit" disabled={!draft.trim() || !online || mutation.isPending}>
          {mutation.isPending ? 'Отправка…' : 'Отправить'}
        </button>
      </div>
      {mutation.isError && (
        <p className="form-error" role="alert">
          Не удалось подтвердить отправку. Проверьте чат перед повторной попыткой.
        </p>
      )}
    </form>
  )
}
