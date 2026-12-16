export interface Channel {
  id: string
  name: string
  removable: boolean
}

interface NewMessage {
  body: string
  channelId: string
  username: string
}

export interface Message extends NewMessage {
  id: string
  removable: boolean
}

async function request<T>(path: string, token: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Authorization', `Bearer ${token}`)
  const timeout = AbortSignal.timeout(15_000)
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout

  const response = await fetch(`/api/v1${path}`, { ...options, headers, signal })
  if (!response.ok) {
    throw new Error(`Chat API returned HTTP ${response.status}`)
  }

  return response.json()
}

export const getChannels = (token: string, signal: AbortSignal) =>
  request<Channel[]>('/channels', token, { signal })

export const getMessages = (token: string, signal: AbortSignal) =>
  request<Message[]>('/messages', token, { signal })

export const sendMessage = (token: string, message: NewMessage) =>
  request<Message>('/messages', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(message),
  })
