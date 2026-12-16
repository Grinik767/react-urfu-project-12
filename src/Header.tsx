import { useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from './authStore'
import { useChatStore } from './chatStore'

export default function Header() {
  const { t } = useTranslation()
  const token = useAuthStore((state) => state.token)
  const clearSession = useAuthStore((state) => state.clearSession)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const handleLogout = () => {
    clearSession()
    useChatStore.getState().resetChat()
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <header className="site-header">
      <nav className="site-nav" aria-label={t('app.navigation')}>
        <Link to="/">{t('app.brand')}</Link>
        {token && <button type="button" onClick={handleLogout}>{t('auth.logout')}</button>}
      </nav>
    </header>
  )
}
