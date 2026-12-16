import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import type { Socket } from 'socket.io-client'
import { useAuthStore } from './authStore'
import LoginPage from './LoginPage'
import './styles.css'

interface SocketProps {
  socket: Socket
}

function ChatPage({ socket }: SocketProps) {
  const [connected, setConnected] = useState(socket.connected)

  useEffect(() => {
    const updateConnection = () => setConnected(socket.connected)

    socket.on('connect', updateConnection)
    socket.on('disconnect', updateConnection)
    updateConnection()

    return () => {
      socket.off('connect', updateConnection)
      socket.off('disconnect', updateConnection)
    }
  }, [socket])

  return (
    <section className="panel">
      <h1>Чат Хекслета</h1>
      <p role="status">{connected ? 'Сервер подключён' : 'Ожидание подключения к серверу'}</p>
    </section>
  )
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

  return (
    <BrowserRouter>
      <main className="page">
        <Routes>
          <Route
            path="/"
            element={token ? <ChatPage socket={socket} /> : <Navigate to="/login" replace />}
          />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
