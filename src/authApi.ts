import { apiRoutes } from './apiRoutes'

interface Credentials {
  username: string
  password: string
}

export async function requestSession(action: 'login' | 'signup', credentials: Credentials) {
  const response = await fetch(apiRoutes.session(action), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  })

  if (!response.ok) {
    return { ok: false, status: response.status } as const
  }

  const data: unknown = await response.json()
  if (!data || typeof data !== 'object' || !('token' in data)
    || typeof data.token !== 'string' || !data.token) {
    throw new Error('Auth response is missing a token')
  }

  return { ok: true, token: data.token } as const
}
