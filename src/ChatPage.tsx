import { Alert, Anchor, Button, Container, Divider, Flex, Group, Paper, Stack, Text, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { useEffect, useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { io, type Socket } from 'socket.io-client'
import { useAppStores, useAuthStore, useChatStore } from './appStores'
import { useChatChannels } from './chat/channelQueries'
import ChannelList from './chat/ChannelList'
import ChannelModal from './chat/ChannelModal'
import MessageForm from './chat/MessageForm'
import MessageList from './chat/MessageList'
import { useChatMessages } from './chat/messageQueries'

interface ChatPageProps {
  socket?: Socket
  token: string
  online: boolean
}

export default function ChatPage({ socket: suppliedSocket, token, online }: ChatPageProps) {
  const { t } = useTranslation()
  const { notifications: notificationStore } = useAppStores()
  const [socket] = useState(() => suppliedSocket ?? io({ autoConnect: false }))
  const username = useAuthStore((state) => state.username)
  const selectedChannelId = useChatStore((state) => state.selectedChannelId)
  const selectChannel = useChatStore((state) => state.selectChannel)
  const modal = useChatStore((state) => state.modal)
  const setModal = useChatStore((state) => state.setModal)

  const channels = useChatChannels(socket, token)
  const { messages, connected } = useChatMessages(socket, token)
  const selectedChannel = channels.data?.find(({ id }) => id === selectedChannelId)
  const modalChannelId = modal && modal.type !== 'add' ? modal.channelId : null
  const modalChannel = channels.data?.find(({ id }) => id === modalChannelId)

  useEffect(() => {
    if (suppliedSocket) return

    socket.connect()
    return () => { socket.disconnect() }
  }, [socket, suppliedSocket])

  useEffect(() => {
    if (channels.data && selectedChannelId && !selectedChannel) selectChannel(null)
    if (channels.data && modalChannelId && !modalChannel) setModal(null)
  }, [channels.data, modalChannel, modalChannelId, selectedChannel, selectedChannelId, selectChannel, setModal])

  let connectionStatus: string = t('chat.connecting')
  if (!online) {
    connectionStatus = t('chat.offline')
  } else if (connected) {
    connectionStatus = t('chat.connected')
  }

  const activeChannel = selectedChannel
    ?? channels.data?.find(({ name }) => name === 'general')
    ?? channels.data?.[0]
  const channelMessages = messages.data?.filter(({ channelId }) => channelId === activeChannel?.id)
  const hasError = channels.isError || messages.isError

  useEffect(() => {
    if (!hasError || !online) return

    notifications.show({
      id: 'chat-load-error',
      message: t('notifications.connectionError'),
      color: 'red',
      role: 'alert',
      closeButtonProps: { 'aria-label': t('actions.close') },
    }, notificationStore)
  }, [hasError, online, notificationStore, channels.errorUpdatedAt, messages.errorUpdatedAt, t])

  const retry = () => {
    if (channels.isError) {
      void channels.refetch()
    }
    if (messages.isError) {
      void messages.refetch()
    }
  }

  return (
    <Container fluid maw={1320} h="calc(100dvh - var(--app-shell-header-height))" mih={420} p="md">
      <Paper component="section" aria-labelledby="chat-title" withBorder shadow="xs" radius="md" h="100%">
        <Stack h="100%" gap={0}>
          <Group component="header" justify="space-between" px="md" py="xs" gap="xs">
            <Title id="chat-title" order={1} size="h3">{t('app.title')}</Title>
            <Text size="sm" c="dimmed" role="status">{connectionStatus}</Text>
          </Group>
          <Divider />

          {hasError && (
            <Alert color="red" mx="md" mt="sm">
              <Group gap="xs" justify="space-between">
                <Text size="sm">{t('chat.loadFailed')}</Text>
                <Button variant="subtle" color="red" size="compact-sm" onClick={retry}>{t('actions.retry')}</Button>
              </Group>
            </Alert>
          )}

          <Flex direction={{ base: 'column', sm: 'row' }} flex={1} mih={0}>
            <ChannelList
              channels={channels.data}
              activeChannelId={activeChannel?.id}
              isLoading={channels.isPending}
              canAdd={online && Boolean(channels.data)}
              onSelect={selectChannel}
              onManage={setModal}
            />
            <Divider hiddenFrom="sm" />
            <Divider orientation="vertical" visibleFrom="sm" />

            {activeChannel && (
              <Flex component="section" direction="column" flex={1} mih={0} miw={0} aria-labelledby="channel-title">
                <Title order={2} id="channel-title" size="h4" px="md" py="xs" lineClamp={1}>
                  {t('channels.displayName', { name: activeChannel.name })}
                </Title>
                <Divider />
                <MessageList messages={channelMessages} isLoading={messages.isPending} />
                <Divider />
                {username ? (
                  <MessageForm
                    key={activeChannel.id}
                    channelId={activeChannel.id}
                    token={token}
                    username={username}
                    online={online}
                  />
                ) : (
                  <Text p="sm"><Trans i18nKey="chat.loginToSend" components={{ loginLink: <Anchor component={Link} to="/login" /> }} /></Text>
                )}
              </Flex>
            )}
          </Flex>
        </Stack>
      </Paper>
      {modal && channels.data && (
        <ChannelModal
          key={`${modal.type}:${modalChannelId ?? ''}`}
          modal={modal}
          channel={modalChannel}
          channels={channels.data}
          token={token}
          online={online}
          onClose={() => setModal(null)}
        />
      )}
    </Container>
  )
}
