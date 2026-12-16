import { notifications } from '@mantine/notifications'
import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAppStores, useAuthStore } from './appStores'
import Header from './Header'
import LoginPage from './LoginPage'
import SignupPage from './SignupPage'
import './styles.css'

const ChatPage = lazy(() => import('./ChatPage'))

interface SocketProps {
  socket?: Socket
}

function subscribeOnline(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

const getOnline = () => navigator.onLine

function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <section className="panel">
      <h1>{t('app.notFound')}</h1>
      <Link to="/">{t('app.backHome')}</Link>
    </section>
  )
}

export default function App({ socket }: SocketProps) {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const { notifications: notificationStore } = useAppStores()
  const online = useSyncExternalStore(subscribeOnline, getOnline)

  useEffect(() => {
    if (online) return

    const id = notifications.show({
      id: 'offline',
      message: t('notifications.connectionError'),
      color: 'red',
      autoClose: false,
      allowClose: false,
      priority: 1,
      role: 'alert',
    }, notificationStore)
    return () => { notifications.hide(id, notificationStore) }
  }, [online, notificationStore, t])

  return (
    <BrowserRouter>
      <Header />
      <main className="page">
        <Routes>
          <Route
            path="/"
            element={token ? (
              <Suspense fallback={<p role="status">{t('chat.loading')}</p>}>
                <ChatPage key={token} socket={socket} token={token} online={online} />
              </Suspense>
            ) : <Navigate to="/login" replace />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
