import { MantineProvider } from '@mantine/core'
import { Notifications } from '@mantine/notifications'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { I18nextProvider } from 'react-i18next'
import type { Socket } from 'socket.io-client'
import App from './App'
import { AppStoresContext, createAppStores } from './appStores'
import { createAppI18n } from './i18n'
import '@mantine/core/styles.layer.css'
import '@mantine/notifications/styles.layer.css'

export default async function init(socket?: Socket) {
  const i18n = await createAppI18n()
  const stores = createAppStores()
  const queryClient = new QueryClient()
  document.title = i18n.t('app.title')
  document.documentElement.lang = i18n.language

  return (
    <I18nextProvider i18n={i18n}>
      <MantineProvider>
        <AppStoresContext.Provider value={stores}>
          <Notifications position="top-right" store={stores.notifications} />
          <QueryClientProvider client={queryClient}>
            <App socket={socket} />
          </QueryClientProvider>
        </AppStoresContext.Provider>
      </MantineProvider>
    </I18nextProvider>
  )
}
