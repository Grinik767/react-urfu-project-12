import { Anchor, AppShell, Box, Button, Group } from '@mantine/core'
import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore, useChatStore } from './appStores'

export default function Header() {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const clearSession = useAuthStore((state) => state.clearSession)
  const resetChat = useChatStore((state) => state.resetChat)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    resetChat()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <AppShell.Header>
      <Box component="nav" aria-label={t('app.navigation')} h="100%" px="md">
        <Group justify="space-between" h="100%" maw={1280} mx="auto">
          <Anchor component={Link} to="/" fw={700} c="dark.9" underline="never">{t('app.brand')}</Anchor>
          {token && <Button variant="outline" size="compact-sm" onClick={handleLogout}>{t('auth.logout')}</Button>}
        </Group>
      </Box>
    </AppShell.Header>
  )
}
