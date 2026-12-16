import { hasLength, useForm } from '@mantine/form'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { requestSession } from './authApi'
import { useAuthStore } from './authStore'

interface SignupValues {
  username: string
  password: string
  confirmPassword: string
}

const fields = [
  { name: 'username', label: 'Имя пользователя', type: 'text', autoComplete: 'username' },
  { name: 'password', label: 'Пароль', type: 'password', autoComplete: 'new-password' },
  { name: 'confirmPassword', label: 'Подтвердите пароль', type: 'password', autoComplete: 'new-password' },
] as const

const usernameLength = hasLength({ min: 3, max: 20 }, 'Имя пользователя должно содержать от 3 до 20 символов.')
const passwordLength = hasLength({ min: 6 }, 'Пароль должен содержать не менее 6 символов.')
const signupError = 'Не удалось зарегистрироваться. Попробуйте ещё раз.'

export default function SignupPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [error, setError] = useState('')
  const form = useForm<SignupValues>({
    initialValues: { username: '', password: '', confirmPassword: '' },
    validate: {
      username: (value) => value.trim() ? usernameLength(value.trim()) : 'Введите имя пользователя.',
      password: (value) => value ? passwordLength(value) : 'Введите пароль.',
      confirmPassword: (value, { password }) => {
        if (!value) return 'Подтвердите пароль.'
        return value === password ? null : 'Пароли должны совпадать.'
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
          form.setFieldError('username', 'Такой пользователь уже существует.')
        } else {
          setError(signupError)
        }
        return
      }

      setSession(session.token, credentials.username)
      navigate('/', { replace: true })
    } catch {
      setError(signupError)
    }
  }

  return (
    <section className="panel">
      <h1>Регистрация</h1>
      <form className="auth-form" onSubmit={form.onSubmit(handleSubmit)} noValidate>
        {fields.map(({ name, label, type, autoComplete }) => {
          const fieldError = form.errors[name]
          const id = `signup-${name}`
          return (
            <div className="auth-field" key={name}>
              <label htmlFor={id}>{label}</label>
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
          {form.submitting ? 'Регистрация…' : 'Зарегистрироваться'}
        </button>
      </form>
      <p className="auth-switch">Уже есть аккаунт? <Link to="/login">Войти</Link></p>
    </section>
  )
}
