import { useRef, useState } from 'react'
import { validateLogin, validateSignup } from '../utils/validation.js'

const emptyValues = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  roomName: '',
}

function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState('login')
  const [values, setValues] = useState(emptyValues)
  const [errors, setErrors] = useState({})
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const isSignup = mode === 'signup'

  function changeMode(nextMode) {
    setMode(nextMode)
    setValues(emptyValues)
    setErrors({})
    setHasSubmitted(false)
  }

  function handleChange(event) {
    const { name, value } = event.target
    const nextValues = { ...values, [name]: value }
    setValues(nextValues)

    if (hasSubmitted) {
      setErrors(isSignup ? validateSignup(nextValues) : validateLogin(nextValues))
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    setHasSubmitted(true)
    const nextErrors = isSignup ? validateSignup(values) : validateLogin(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length || submittingRef.current) {
      return
    }

    submittingRef.current = true
    setIsSubmitting(true)
    try {
      onAuthenticate({
        name: isSignup ? values.name.trim() : '',
        email: values.email.trim(),
        roomName: isSignup ? values.roomName.trim() : '',
      })
    } finally {
      submittingRef.current = false
      setIsSubmitting(false)
    }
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

          <div className="story-preview" aria-label="Sample roommate balances">
            <div className="preview-heading">
              <span className="preview-room-icon" aria-hidden="true">⌂</span>
              <span><strong>Maple House</strong><small>December overview</small></span>
              <span className="preview-live"><i /> Live demo</span>
            </div>
            <div className="preview-total">
              <span>Shared this month</span>
              <strong>₹38,394.75</strong>
            </div>
            <div className="preview-members">
              <span className="avatar avatar-violet">MP</span>
              <span className="avatar avatar-blue">NK</span>
              <span className="avatar avatar-peach">SG</span>
              <span className="avatar avatar-green">EB</span>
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
                ? 'Set up your account to start sharing fairly.'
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
                {errors.name && <span className="field-error" id="auth-name-error" role="alert">{errors.name}</span>}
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
              {errors.email && <span className="field-error" id="auth-email-error" role="alert">{errors.email}</span>}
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
              {errors.password && <span className="field-error" id="auth-password-error" role="alert">{errors.password}</span>}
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
                  {errors.confirmPassword && <span className="field-error" id="auth-confirm-error" role="alert">{errors.confirmPassword}</span>}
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
                  {errors.roomName && <span className="field-error" id="auth-room-error" role="alert">{errors.roomName}</span>}
                </label>
              </>
            )}
            {!isSignup && (
              <div className="auth-options">
                <label className="remember-option">
                  <input type="checkbox" name="remember" />
                  <span>Remember me</span>
                </label>
                <span className="forgot-link" title="Demo UI only">Forgot password?</span>
              </div>
            )}
            <button className="auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Opening your room…' : isSignup ? 'Create account' : 'Sign in'}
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
            <span aria-hidden="true">✳</span> This is a frontend demo. Valid details open
            the sample room; nothing is sent to a server.
          </p>
        </div>
        <div className="auth-bottom-note">
          <span>© 2026 SmartRoom</span>
          <span>Terms <b>·</b> Privacy</span>
        </div>
      </section>
    </main>
  )
}

export default AuthScreen
