import { notifications } from '@mantine/notifications'
import { onlineManager, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useEffect, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import Header from './Header'
import LoginPage from './LoginPage'
import SignupPage from './SignupPage'
import './styles.css'

const ChatPage = lazy(() => import('./ChatPage'))

interface SocketProps {
  socket?: Socket
}

const subscribeOnline = (callback: () => void) => onlineManager.subscribe(callback)
const getOnline = () => onlineManager.isOnline()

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
  const [queryClient] = useState(() => new QueryClient())
  const online = useSyncExternalStore(subscribeOnline, getOnline)

  useEffect(() => {
    if (online) return

    const id = notifications.show({
      id: 'offline',
      message: t('chat.offline'),
      color: 'red',
      autoClose: false,
      allowClose: false,
      priority: 1,
      role: 'alert',
    })
    return () => { notifications.hide(id) }
  }, [online, t])

  return (
    <QueryClientProvider client={queryClient}>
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
    </QueryClientProvider>
  )
}
