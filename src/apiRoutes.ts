const apiBase = '/api/v1'
const channelsPath = `${apiBase}/channels`

export const apiRoutes = {
  session: (action: 'login' | 'signup') => `${apiBase}/${action}`,
  channels: () => channelsPath,
  channel: (id: string) => `${channelsPath}/${encodeURIComponent(id)}`,
  messages: () => `${apiBase}/messages`,
}
