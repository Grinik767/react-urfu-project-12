import { createRoot } from 'react-dom/client'
import init from './init'

async function initMonitoring() {
  const dsn = import.meta.env.VITE_SENTRY_DSN?.trim()
  if (!dsn) return

  try {
    const Sentry = await import('@sentry/react')
    Sentry.init({
      dsn,
      environment: import.meta.env.MODE,
      dataCollection: {
        userInfo: false,
        cookies: false,
        httpHeaders: false,
        httpBodies: [],
        urlQueryParams: false,
      },
      maxBreadcrumbs: 0,
      integrations: (defaults) => defaults.filter(({ name }) => name !== 'BrowserSession'),
    })

    const reportReactError = Sentry.reactErrorHandler((error) => console.error(error))
    return { onUncaughtError: reportReactError, onCaughtError: reportReactError }
  } catch (error) {
    console.error('Error monitoring failed to initialize', error)
  }
}

const start = async () => {
  const rootOptions = await initMonitoring()
  const root = document.getElementById('root')
  if (!root) {
    throw new Error('Root element is missing')
  }

  const app = await init()
  createRoot(root, rootOptions).render(app)
}

start()
