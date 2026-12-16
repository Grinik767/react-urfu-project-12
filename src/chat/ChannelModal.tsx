import { Box, Button, Group, Modal, Stack, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import type { FormEvent, ReactNode } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import type { Channel } from '../chatApi'
import type { ChannelModal as ModalState } from '../chatStore'
import { useChangeChannel } from './channelQueries'
import { censorProfanity } from './profanity'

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
  const { t } = useTranslation()

  return (
    <Modal
      opened
      centered
      title={title}
      onClose={onClose}
      closeOnEscape={!pending}
      closeOnClickOutside={!pending}
      closeButtonProps={{ disabled: pending, 'aria-label': t('actions.closeDialog') }}
    >
      {children}
    </Modal>
  )
}

const nameLimits = { min: 3, max: 20 }
const normalizeName = (name: string) => censorProfanity(name.trim())

function ChannelNameForm({ modal, channel, channels, token, online, onClose }: ChannelModalProps) {
  const { t } = useTranslation()
  const validateLength = hasLength(nameLimits, t('channels.nameLength', nameLimits))
  const mutation = useChangeChannel(token)
  const renaming = modal.type === 'rename'
  const form = useForm({
    initialValues: { name: channel?.name ?? '' },
    transformValues: ({ name }) => ({ name: normalizeName(name) }),
    validate: {
      name: (value) => {
        const name = normalizeName(value)
        return validateLength(name)
          ?? (channels.some((item) => item.id !== channel?.id && item.name === name)
            ? t('channels.duplicateName')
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
    <Dialog title={t(renaming ? 'channels.renameTitle' : 'channels.add')} pending={mutation.isPending} onClose={onClose}>
      <Box component="form" onSubmit={submit}>
        <Stack gap="sm">
          <TextInput
            id="channel-name"
            name="name"
            label={t('channels.name')}
            autoComplete="off"
            data-autofocus
            readOnly={mutation.isPending}
            errorProps={{ role: 'alert' }}
            {...form.getInputProps('name')}
          />
          {mutation.isError && <Text size="sm" c="red" role="alert">{t('channels.saveFailed')}</Text>}
          <Group justify="flex-end" gap="xs">
            <Button type="button" variant="default" onClick={onClose} disabled={mutation.isPending}>{t('actions.cancel')}</Button>
            <Button type="submit" loading={mutation.isPending} disabled={!online}>
              {t(mutation.isPending ? 'channels.saving' : renaming ? 'channels.save' : 'channels.create')}
            </Button>
          </Group>
        </Stack>
      </Box>
    </Dialog>
  )
}

function RemoveChannelForm({ channel, token, online, onClose }: {
  channel: Channel
  token: string
  online: boolean
  onClose: () => void
}) {
  const { t } = useTranslation()
  const mutation = useChangeChannel(token)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!online || mutation.isPending) return

    mutation.mutate({ type: 'remove', channel }, { onSuccess: onClose })
  }

  return (
    <Dialog title={t('channels.removeTitle')} pending={mutation.isPending} onClose={onClose}>
      <Box component="form" onSubmit={submit}>
        <Stack gap="sm">
          <Text>
            <Trans
              i18nKey="channels.removeConfirmation"
              components={{ channel: <Text span inherit fw={700}>{t('channels.displayName', { name: channel.name })}</Text> }}
            />
          </Text>
          {mutation.isError && <Text size="sm" c="red" role="alert">{t('channels.removeFailed')}</Text>}
          <Group justify="flex-end" gap="xs">
            <Button type="button" variant="default" onClick={onClose} disabled={mutation.isPending}>{t('actions.cancel')}</Button>
            <Button type="submit" data-autofocus color="red" loading={mutation.isPending} disabled={!online}>
              {t(mutation.isPending ? 'channels.removing' : 'channels.remove')}
            </Button>
          </Group>
        </Stack>
      </Box>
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
