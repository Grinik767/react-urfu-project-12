import { Anchor, Box, Button, PasswordInput, Stack, Text, TextInput } from '@mantine/core'
import { useForm } from '@mantine/form'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { requestSession } from './authApi'
import { useAuthStore } from './appStores'
import AuthPanel from './AuthPanel'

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
    <AuthPanel
      title={t('auth.login.title')}
      footer={<Trans i18nKey="auth.login.signupPrompt" components={{ signupLink: <Anchor component={Link} to="/signup" /> }} />}
    >
      <Box component="form" onSubmit={form.onSubmit(handleSubmit)}>
        <Stack gap="sm">
          <TextInput
            label={t('auth.login.username')}
            id="username"
            name="username"
            autoComplete="username"
            {...form.getInputProps('username')}
          />
          <PasswordInput
            label={t('auth.fields.password')}
            id="password"
            name="password"
            autoComplete="current-password"
            visibilityToggleButtonProps={{ 'aria-label': t('auth.fields.togglePassword') }}
            {...form.getInputProps('password')}
          />
          {error && <Text size="sm" c="red" role="alert">{error}</Text>}
          <Button type="submit" variant="outline" loading={form.submitting}>{t('auth.login.submit')}</Button>
        </Stack>
      </Box>
    </AuthPanel>
  )
}
