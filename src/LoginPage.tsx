import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { requestSession } from './authApi'
import { useAuthStore } from './authStore'

interface LoginValues {
  username: string
  password: string
}

export default function LoginPage() {
  const { t } = useTranslation()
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
          ? t('auth.login.invalidCredentials')
          : t('auth.login.failed'))
        return
      }

      setSession(session.token, values.username)
      navigate('/', { replace: true })
    } catch {
      setError(t('auth.login.failed'))
    }
  }

  return (
    <section className="panel">
      <h1>{t('auth.login.title')}</h1>
      <form className="auth-form" onSubmit={form.onSubmit(handleSubmit)}>
        <label htmlFor="username">{t('auth.fields.username')}</label>
        <input
          id="username"
          name="username"
          autoComplete="username"
          {...form.getInputProps('username')}
        />

        <label htmlFor="password">{t('auth.fields.password')}</label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          {...form.getInputProps('password')}
        />

        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={form.submitting}>{t('auth.login.submit')}</button>
      </form>
      <p className="auth-switch">
        <Trans i18nKey="auth.login.signupPrompt" components={{ signupLink: <Link to="/signup" /> }} />
      </p>
    </section>
  )
}
