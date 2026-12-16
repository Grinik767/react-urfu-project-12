import { createRoot } from 'react-dom/client'
import { io } from 'socket.io-client'
import init from './init'

const start = async () => {
  const root = document.getElementById('root')
  if (!root) {
    throw new Error('Root element is missing')
  }

  const socket = io()
  const app = await init(socket)
  createRoot(root).render(app)
}

start()
