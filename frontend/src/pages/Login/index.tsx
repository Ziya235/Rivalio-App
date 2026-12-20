import { LoginForm, LoginHero } from './components'

export default function LoginPage() {

  return (
    <div
      className="relative grid min-h-dvh lg:h-dvh lg:grid-cols-2 lg:overflow-hidden bg-bg"
    >
      <LoginHero />
      <LoginForm />
    </div>
  )
}
