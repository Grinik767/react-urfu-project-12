import { hasLength, useForm } from '@mantine/form'
import { useEffect, useRef } from 'react'
import type { FormEvent, ReactNode } from 'react'
import type { Channel } from '../chatApi'
import type { ChannelModal as ModalState } from '../chatStore'
import { useChangeChannel } from './channelQueries'

interface ChannelModalProps {
  modal: ModalState
  channel: Channel | undefined
  channels: Channel[]
  token: string
  online: boolean
  onClose: () => void
}

interface DialogProps {
  title: string
  pending: boolean
  onClose: () => void
  children: ReactNode
}

function Dialog({ title, pending, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    dialog.showModal()
    dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="channel-dialog"
      aria-labelledby="channel-dialog-title"
      onCancel={(event) => {
        event.preventDefault()
        if (!pending) onClose()
      }}
    >
      <h2 id="channel-dialog-title">{title}</h2>
      {children}
    </dialog>
  )
}

const validateLength = hasLength({ min: 3, max: 20 }, 'Введите от 3 до 20 символов.')

function ChannelNameForm({ modal, channel, channels, token, online, onClose }: ChannelModalProps) {
  const mutation = useChangeChannel(token)
  const renaming = modal.type === 'rename'
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    transformValues: ({ name }) => ({ name: name.trim() }),
    validate: {
      name: (value) => {
        const name = value.trim()
        return validateLength(name)
          ?? (channels.some((item) => item.id !== channel?.id && item.name === name)
            ? 'Канал с таким именем уже существует.'
            : null)
      },
    },
  })

  const submit = form.onSubmit(({ name }) => {
    if (!online || mutation.isPending) return

    if (renaming && channel) {
      mutation.mutate({ type: 'rename', channel, name }, { onSuccess: onClose })
    } else if (modal.type === 'add') {
      mutation.mutate({ type: 'add', name }, { onSuccess: onClose })
    }
  })

  return (
    <Dialog title={renaming ? 'Переименовать канал' : 'Добавить канал'} pending={mutation.isPending} onClose={onClose}>
      <form className="channel-dialog-form" onSubmit={submit}>
        <label htmlFor="channel-name">Имя канала</label>
        <input
          id="channel-name"
          name="name"
          autoComplete="off"
          data-initial-focus
          aria-invalid={Boolean(form.errors.name)}
          aria-describedby={form.errors.name ? 'channel-name-error' : undefined}
          readOnly={mutation.isPending}
          {...form.getInputProps('name', { withError: false })}
        />
        {form.errors.name && <p id="channel-name-error" className="form-error" role="alert">{form.errors.name}</p>}
        {mutation.isError && <p className="form-error" role="alert">Не удалось сохранить канал. Попробуйте ещё раз.</p>}
        <div className="channel-dialog-actions">
          <button type="button" onClick={onClose} disabled={mutation.isPending}>Отмена</button>
          <button type="submit" disabled={!online || mutation.isPending}>
            {mutation.isPending ? 'Сохранение…' : renaming ? 'Сохранить' : 'Добавить'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

function RemoveChannelForm({ channel, token, online, onClose }: {
  channel: Channel
  token: string
  online: boolean
  onClose: () => void
}) {
  const mutation = useChangeChannel(token)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!online || mutation.isPending) return

    mutation.mutate({ type: 'remove', channel }, { onSuccess: onClose })
  }

  return (
    <Dialog title="Удалить канал" pending={mutation.isPending} onClose={onClose}>
      <form className="channel-dialog-form" onSubmit={submit}>
        <p>Удалить канал <strong># {channel.name}</strong> и все его сообщения?</p>
        {mutation.isError && <p className="form-error" role="alert">Не удалось удалить канал. Попробуйте ещё раз.</p>}
        <div className="channel-dialog-actions">
          <button type="button" onClick={onClose} disabled={mutation.isPending}>Отмена</button>
          <button type="submit" data-initial-focus data-danger disabled={!online || mutation.isPending}>
            {mutation.isPending ? 'Удаление…' : 'Удалить'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

export default function ChannelModal(props: ChannelModalProps) {
  if (props.modal.type === 'remove' && props.channel?.removable) {
    return <RemoveChannelForm channel={props.channel} token={props.token} online={props.online} onClose={props.onClose} />
  }

  if (props.modal.type === 'add' || (props.modal.type === 'rename' && props.channel?.removable)) {
    return <ChannelNameForm {...props} />
  }

  return null
}
