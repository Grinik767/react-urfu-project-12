import { useEffect, useState } from 'react'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import LoginPage from './LoginPage.jsx'
import './styles.css'

function ChatPage({ socket }) {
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
      <Link to="/login">Войти</Link>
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

export default function App({ socket }) {
  return (
    <BrowserRouter>
      <main className="page">
        <Routes>
          <Route path="/" element={<ChatPage socket={socket} />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}
