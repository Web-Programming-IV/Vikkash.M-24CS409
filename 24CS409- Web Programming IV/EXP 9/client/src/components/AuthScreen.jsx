import { useState } from 'react'

export default function AuthScreen({ onAuthenticate, error }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [submitting, setSubmitting] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setSubmitting(true)
    await onAuthenticate(values, mode)
    setSubmitting(false)
  }

  function switchMode() {
    setMode(mode === 'login' ? 'register' : 'login')
    setValues({ name: '', email: '', password: '' })
  }

  return (
    <main className="auth-page">
      <section className="auth-card panel">
        <a className="brand auth-brand" href="#overview">
          <span className="brand-mark">S</span><span>smartroom</span>
        </a>
        <span className="eyebrow">MONGODB ANALYTICS</span>
        <h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p>Sign in to securely inspect your room’s live expense data.</p>
        <form className="auth-form" onSubmit={submit}>
          {mode === 'register' && (
            <label>
              Name
              <input
                required
                maxLength="100"
                value={values.name}
                onChange={(event) => setValues({ ...values, name: event.target.value })}
              />
            </label>
          )}
          <label>
            Email address
            <input
              required
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(event) => setValues({ ...values, email: event.target.value })}
            />
          </label>
          <label>
            Password
            <input
              required
              type="password"
              minLength="8"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              value={values.password}
              onChange={(event) => setValues({ ...values, password: event.target.value })}
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="button button-primary auth-submit" type="submit" disabled={submitting}>
            {submitting ? 'Connecting…' : mode === 'login' ? 'Sign in' : 'Create account'}
          </button>
        </form>
        <button className="auth-toggle" type="button" onClick={switchMode}>
          {mode === 'login' ? 'New to SmartRoom? Create an account' : 'Already registered? Sign in'}
        </button>
      </section>
    </main>
  )
}
