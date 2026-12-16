import { useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from './authStore'
import { useChatStore } from './chatStore'

export default function Header() {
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
      <nav className="site-nav" aria-label="Основная навигация">
        <Link to="/">Hexlet Chat</Link>
        {token && <button type="button" onClick={handleLogout}>Выйти</button>}
      </nav>
    </header>
  )
}
