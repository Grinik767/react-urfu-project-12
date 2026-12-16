import { createRoot } from 'react-dom/client'
import init from './init'

const start = async () => {
  const root = document.getElementById('root')
  if (!root) {
    throw new Error('Root element is missing')
  }

  const app = await init()
  createRoot(root).render(app)
}

start()
