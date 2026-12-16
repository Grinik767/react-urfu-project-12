import { hasLength, useForm } from '@mantine/form'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { requestSession } from './authApi'
import { useAuthStore } from './appStores'

interface SignupValues {
  username: string
  password: string
  confirmPassword: string
}

const fields = [
  { name: 'username', type: 'text', autoComplete: 'username' },
  { name: 'password', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', type: 'password', autoComplete: 'new-password' },
] as const

const usernameLimits = { min: 3, max: 20 }
const passwordLimits = { min: 6 }

export default function SignupPage() {
  const { t } = useTranslation()
  const usernameLength = hasLength(usernameLimits, t('auth.signup.usernameLength', usernameLimits))
  const passwordLength = hasLength(passwordLimits, t('auth.signup.passwordLength', passwordLimits))
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [error, setError] = useState('')
  const form = useForm<SignupValues>({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: {
      username: (value) => value.trim() ? usernameLength(value.trim()) : t('auth.signup.usernameRequired'),
      password: (value) => value ? passwordLength(value) : t('auth.signup.passwordRequired'),
      confirmPassword: (value, { password }) => {
        if (!value) return t('auth.signup.confirmationRequired')
        return value === password ? null : t('auth.signup.passwordMismatch')
      },
    },
  })

  const handleSubmit = async ({ username, password }: SignupValues) => {
    setError('')
    const credentials = { username: username.trim(), password }

    try {
      const session = await requestSession('signup', credentials)
      if (!session.ok) {
        if (session.status === 409) {
          form.setFieldError('username', t('auth.signup.duplicateUsername'))
        } else {
          setError(t('auth.signup.failed'))
        }
        return
      }

      setSession(session.token, credentials.username)
      navigate('/', { replace: true })
    } catch {
      setError(t('auth.signup.failed'))
    }
  }

  return (
    <section className="panel">
      <h1>{t('auth.signup.title')}</h1>
      <form className="auth-form" onSubmit={form.onSubmit(handleSubmit)} noValidate>
        {fields.map(({ name, type, autoComplete }) => {
          const fieldError = form.errors[name]
          const id = `signup-${name}`
          return (
            <div className="auth-field" key={name}>
              <label htmlFor={id}>{t(`auth.fields.${name}`)}</label>
              <input
                {...form.getInputProps(name, { withError: false })}
                id={id}
                name={name}
                type={type}
                autoComplete={autoComplete}
                required
                readOnly={form.submitting}
                aria-invalid={Boolean(fieldError)}
                aria-describedby={fieldError ? `${id}-error` : undefined}
              />
              {fieldError && <p id={`${id}-error`} className="form-error" role="alert">{fieldError}</p>}
            </div>
          )
        })}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button type="submit" disabled={form.submitting}>
          {t(form.submitting ? 'auth.signup.pending' : 'auth.signup.submit')}
        </button>
      </form>
      <p className="auth-switch">
        <Trans i18nKey="auth.signup.loginPrompt" components={{ loginLink: <Link to="/login" /> }} />
      </p>
    </section>
  )
}
