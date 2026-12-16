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
    <section className="chat" aria-labelledby="chat-title">
      <header className="chat-header">
        <h1 id="chat-title">{t('app.title')}</h1>
        <p role="status">{connectionStatus}</p>
      </header>

      {hasError && (
        <div className="chat-notice">
          <p role="alert">{t('chat.loadFailed')}</p>
          <button type="button" onClick={retry}>{t('actions.retry')}</button>
        </div>
      )}

      <div className="chat-layout">
        <ChannelList
          channels={channels.data}
          activeChannelId={activeChannel?.id}
          isLoading={channels.isPending}
          canAdd={online && Boolean(channels.data)}
          onSelect={selectChannel}
          onManage={setModal}
        />

        {activeChannel && (
          <section className="conversation" aria-labelledby="channel-title">
            <h2 id="channel-title">{t('channels.displayName', { name: activeChannel.name })}</h2>
            <MessageList messages={channelMessages} isLoading={messages.isPending} />
            {username ? (
              <MessageForm
                key={activeChannel.id}
                channelId={activeChannel.id}
                token={token}
                username={username}
                online={online}
              />
            ) : (
              <p><Trans i18nKey="chat.loginToSend" components={{ loginLink: <Link to="/login" /> }} /></p>
            )}
          </section>
        )}
      </div>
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
    </section>
  )
}
