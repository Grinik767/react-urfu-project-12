import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import ChatPage from './ChatPage'
import Header from './Header'
import LoginPage from './LoginPage'
import SignupPage from './SignupPage'
import './styles.css'

interface SocketProps {
  socket: Socket
}

function NotFoundPage() {
  return (
    <section className="panel">
      <h1>404 — Страница не найдена</h1>
      <Link to="/">Вернуться на главную</Link>
    </section>
  )
}

export default function App({ socket }: SocketProps) {
  const token = useAuthStore((state) => state.token)
  const [queryClient] = useState(() => new QueryClient())

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Header />
        <main className="page">
          <Routes>
            <Route
              path="/"
              element={token
                ? <ChatPage key={token} socket={socket} token={token} />
                : <Navigate to="/login" replace />}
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
