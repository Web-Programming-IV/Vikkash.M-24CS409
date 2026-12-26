import { useRef, useState } from 'react'
import { validateLogin, validateSignup } from '../utils/validation.js'

const initialValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  roomName: '',
}

function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isSignup = mode === 'signup'

  function changeMode(nextMode) {
    setMode(nextMode)
    setValues(initialValues)
    setErrors({})
    setFormError('')
    setHasSubmitted(false)
  }

  function handleChange(event) {
    const nextValues = { ...values, [event.target.name]: event.target.value }
    setValues(nextValues)
    setFormError('')
    if (hasSubmitted) setErrors(isSignup ? validateSignup(nextValues) : validateLogin(nextValues))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = isSignup ? validateSignup(values) : validateLogin(values)
    setErrors(nextErrors)
    setFormError('')
    if (Object.keys(nextErrors).length || submittingRef.current) return

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      await onAuthenticate({
        mode,
        name: values.name.trim(),
        email: values.email.trim(),
        password: values.password,
        roomName: values.roomName.trim(),
      })
    } catch (error) {
      setFormError(error.message)
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
  }

  function renderError(field, id) {
    return errors[field]
      ? <span className="field-error" id={id} role="alert">{errors[field]}</span>
      : null
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <a className="auth-brand" href="#welcome" aria-label="SmartRoom home">
          <span className="brand-symbol" aria-hidden="true">S</span>
          <span>smartroom</span>
        </a>
        <div className="story-content">
          <span className="story-kicker"><span /> SHARED LIVING, SIMPLIFIED</span>
          <h1>Good homes run on <span>good balance.</span></h1>
          <p>
            The little things add up. Keep shared expenses clear, fair, and
            stress-free for everyone at home.
          </p>
          <div className="story-preview" aria-label="SmartRoom expense sharing">
            <div className="preview-heading">
              <span className="preview-room-icon" aria-hidden="true">⌂</span>
              <span><strong>Your shared home</strong><small>Expenses, all in balance</small></span>
              <span className="preview-live"><i /> Connected</span>
            </div>
            <div className="preview-total">
              <span>Everyone on the same page</span>
              <strong>Fair, every time.</strong>
            </div>
            <div className="preview-members">
              <span className="avatar avatar-violet">SR</span>
              <span className="avatar avatar-blue">SR</span>
              <span className="avatar avatar-peach">SR</span>
              <span className="avatar avatar-green">SR</span>
              <span className="preview-member-text">Your room, in sync.</span>
            </div>
          </div>
        </div>
        <div className="story-footer">
          <span>Made for happier shared homes</span>
          <span>PRIVATE BY DESIGN <b>·</b> SIMPLE BY NATURE</span>
        </div>
        <span className="story-orb story-orb-one" aria-hidden="true" />
        <span className="story-orb story-orb-two" aria-hidden="true" />
      </section>

      <section className="auth-panel" id="welcome">
        <div className="auth-form-wrap">
          <div className="mobile-auth-brand">
            <span className="brand-symbol" aria-hidden="true">S</span>
            smartroom
          </div>
          <div className="auth-heading">
            <span className="auth-step">{isSignup ? 'CREATE YOUR SPACE' : 'WELCOME BACK'}</span>
            <h2>{isSignup ? 'Make yourself at home.' : 'Your home, in balance.'}</h2>
            <p>
              {isSignup
                ? 'Create your account and your first room.'
                : 'Sign in to pick up where your household left off.'}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {isSignup && (
              <label className="auth-field">
                <span>Full name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Maya Patel"
                  value={values.name}
                  onChange={handleChange}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'auth-name-error' : undefined}
                />
                {renderError('name', 'auth-name-error')}
              </label>
            )}
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'auth-email-error' : undefined}
              />
              {renderError('email', 'auth-email-error')}
            </label>
            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder={isSignup ? 'At least 8 characters' : 'Enter your password'}
                value={values.password}
                onChange={handleChange}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'auth-password-error' : undefined}
              />
              {renderError('password', 'auth-password-error')}
            </label>
            {isSignup && (
              <>
                <label className="auth-field">
                  <span>Confirm password</span>
                  <input
                    type="password"
                    name="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={values.confirmPassword}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.confirmPassword)}
                    aria-describedby={errors.confirmPassword ? 'auth-confirm-error' : undefined}
                  />
                  {renderError('confirmPassword', 'auth-confirm-error')}
                </label>
                <label className="auth-field">
                  <span>Room name</span>
                  <input
                    type="text"
                    name="roomName"
                    placeholder="e.g. Maple House"
                    value={values.roomName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.roomName)}
                    aria-describedby={errors.roomName ? 'auth-room-error' : undefined}
                  />
                  {renderError('roomName', 'auth-room-error')}
                </label>
              </>
            )}
            {!isSignup && (
              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" name="remember" />
                  <span>Keep me signed in for this session</span>
                </label>
              </div>
            )}
            {formError && <p className="form-error-banner" role="alert">{formError}</p>}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Connecting…' : isSignup ? 'Create account' : 'Sign in'}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? 'Already part of a room?' : 'New to SmartRoom?'}{' '}
            <button type="button" onClick={() => changeMode(isSignup ? 'login' : 'signup')}>
              {isSignup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="auth-demo-note">
            <span aria-hidden="true">✳</span> Your account, rooms, and expenses are saved
            securely in your SmartRoom database.
          </p>
        </div>
        <div className="auth-bottom-note">
          <span>© 2026 SmartRoom</span>
          <span>Private <b>·</b> Secure</span>
        </div>
      </section>
    </main>
  )
}

export default AuthScreen
