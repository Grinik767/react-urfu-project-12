import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { onlineManager } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import type { Socket } from 'socket.io-client'
import App from './App'
import { createAppI18n } from './i18n'
import '@mantine/core/styles.layer.css'
import '@mantine/notifications/styles.layer.css'

export default async function init(socket?: Socket) {
  const i18n = await createAppI18n()
  document.title = i18n.t('app.title')
  document.documentElement.lang = i18n.language
  onlineManager.setOnline(navigator.onLine)

  return (
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <Notifications position="top-right" />
        <App socket={socket} />
      </MantineProvider>
    </I18nextProvider>
  )
}
