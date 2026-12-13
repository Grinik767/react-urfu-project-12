import { useEffect, useState } from 'react'

export default function App({ socket }) {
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
    <main>
      <h1>Чат Хекслета</h1>
      <p role="status">{connected ? 'Сервер подключён' : 'Ожидание подключения к серверу'}</p>
    </main>
  )
}
