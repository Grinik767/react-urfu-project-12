import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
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
      const response = await fetch('/api/v1/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })

      if (response.status === 401) {
        setError('Неверные имя пользователя или пароль')
        return
      }

      if (!response.ok) {
        throw new Error(`Login request failed with status ${response.status}`)
      }

      const data: unknown = await response.json()
      if (!data || typeof data !== 'object' || !('token' in data)
        || typeof data.token !== 'string' || !data.token) {
        throw new Error('Login response is missing a token')
      }

      setSession(data.token, values.username)
      navigate('/', { replace: true })
    } catch {
      setError('Не удалось войти. Попробуйте ещё раз.')
    }
  }

  return (
    <section className="panel">
      <Link to="/">Чат Хекслета</Link>
      <h1>Вход в чат</h1>
      <form className="login-form" onSubmit={form.onSubmit(handleSubmit)}>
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
    </section>
  )
}
