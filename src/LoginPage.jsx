import { useForm } from '@mantine/form'
import { Link } from 'react-router-dom'

export default function LoginPage() {
  const form = useForm({
    initialValues: { username: '', password: '' },
  })

  return (
    <section className="panel">
      <Link to="/">Чат Хекслета</Link>
      <h1>Вход в чат</h1>
      <form className="login-form" onSubmit={(event) => event.preventDefault()}>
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

        <button type="submit">Войти</button>
      </form>
    </section>
  )
}
