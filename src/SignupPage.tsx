import { Anchor, Box, Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core'
import { hasLength, useForm } from '@mantine/form'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { requestSession } from './authApi'
import { useAuthStore } from './appStores'
import AuthPanel from './AuthPanel'

interface SignupValues {
  username: string
  password: string
  confirmPassword: string
}

const fields = [
  { name: 'username', Input: TextInput, autoComplete: 'username' },
  { name: 'password', Input: PasswordInput, autoComplete: 'new-password' },
  { name: 'confirmPassword', Input: PasswordInput, autoComplete: 'new-password' },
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
    <AuthPanel
      title={t('auth.signup.title')}
      footer={<Trans i18nKey="auth.signup.loginPrompt" components={{ loginLink: <Anchor component={Link} to="/login" /> }} />}
    >
      <Box component="form" onSubmit={form.onSubmit(handleSubmit)} noValidate>
        <Stack gap="sm">
          {fields.map(({ name, Input, autoComplete }) => (
            <Input
              key={name}
              id={`signup-${name}`}
              name={name}
              label={t(`auth.fields.${name}`)}
              autoComplete={autoComplete}
              required
              withAsterisk={false}
              readOnly={form.submitting}
              errorProps={{ role: 'alert' }}
              {...(Input === PasswordInput && { visibilityToggleButtonProps: { 'aria-label': t('auth.fields.togglePassword') } })}
              {...form.getInputProps(name)}
            />
          ))}
          {error && <Text size="sm" c="red" role="alert">{error}</Text>}
          <Button type="submit" variant="outline" loading={form.submitting}>
            {t(form.submitting ? 'auth.signup.pending' : 'auth.signup.submit')}
          </Button>
        </Stack>
      </Box>
    </AuthPanel>
  )
}
