import { I18nextProvider } from 'react-i18next'
import type { Socket } from 'socket.io-client'
import App from './App'
import { createAppI18n } from './i18n'

export default async function init(socket: Socket) {
  const i18n = await createAppI18n()
  document.title = i18n.t('app.title')
  document.documentElement.lang = i18n.language

  return (
    <I18nextProvider i18n={i18n}>
      <App socket={socket} />
    </I18nextProvider>
  )
}
