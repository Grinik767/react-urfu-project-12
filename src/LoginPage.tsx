import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requestSession } from './authApi'
import { useAuthStore } from './authStore'

interface LoginValues {
  username: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [error, setError] = useState('')
  const form = useForm<LoginValues>({
    initialValues: { username: '', password: '' },
  })

  const handleSubmit = async (values: LoginValues) => {
    setError('')

    try {
      const session = await requestSession('login', values)
      if (!session.ok) {
        setError(session.status === 401
          ? 'Неверные имя пользователя или пароль'
          : 'Не удалось войти. Попробуйте ещё раз.')
        return
      }

      setSession(session.token, values.username)
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось войти. Попробуйте ещё раз.')
    }
  }

  return (
    <section className="panel">
      <h1>Вход в чат</h1>
      <form className="auth-form" onSubmit={form.onSubmit(handleSubmit)}>
        <label htmlFor="username">Имя пользователя</label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          {...form.getInputProps('username')}
        />

        <label htmlFor="password">Пароль</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          {...form.getInputProps('password')}
        />

        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={form.submitting}>Войти</button>
      </form>
      <p className="auth-switch">Нет аккаунта? <Link to="/signup">Зарегистрироваться</Link></p>
    </section>
  )
}
