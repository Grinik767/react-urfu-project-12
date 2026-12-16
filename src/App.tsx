import { Anchor, AppShell, Center, Paper, Stack, Text, Title } from '@mantine/core'
import { notifications } from '@mantine/notifications'
import { lazy, Suspense, useEffect, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAppStores, useAuthStore } from './appStores'
import Header from './Header'

const ChatPage = lazy(() => import('./ChatPage'))
const LoginPage = lazy(() => import('./LoginPage'))
const SignupPage = lazy(() => import('./SignupPage'))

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
    <Center mih="calc(100dvh - var(--app-shell-header-height))" p="md">
      <Paper component="section" withBorder p="xl" radius="md">
        <Stack align="center">
          <Title order={1} size="h2" ta="center">{t('app.notFound')}</Title>
          <Anchor component={Link} to="/">{t('app.backHome')}</Anchor>
        </Stack>
      </Paper>
    </Center>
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
      <AppShell header={{ height: 56 }}>
        <Header />
        <AppShell.Main bg="gray.0">
          <Suspense fallback={<Text role="status" p="md">{t('app.loading')}</Text>}>
            <Routes>
              <Route
                path="/"
                element={token ? (
                  <ChatPage key={token} socket={socket} token={token} online={online} />
                ) : <Navigate to="/login" replace />}
              />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </AppShell.Main>
      </AppShell>
    </BrowserRouter>
  )
}
