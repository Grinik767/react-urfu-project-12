import type { Socket } from 'socket.io-client'
import App from './App'

export default async function init(socket: Socket) {
  return <App socket={socket} />
}
