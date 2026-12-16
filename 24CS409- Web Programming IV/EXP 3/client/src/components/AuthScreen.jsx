import { useState } from 'react'

function AuthScreen({ onAuthenticate }) {
  const [mode, setMode] = useState('login')
  const isSignup = mode === 'signup'

  function handleSubmit(event) {
    event.preventDefault()
    onAuthenticate()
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

          <form className="auth-form" onSubmit={handleSubmit}>
            {isSignup && (
              <label className="auth-field">
                <span>Your name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="e.g. Maya Patel"
                  minLength={2}
                  required
                />
              </label>
            )}
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </label>
            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                placeholder="At least 8 characters"
                minLength={8}
                required
              />
            </label>
            {isSignup && (
              <label className="auth-field">
                <span>Room name</span>
                <input
                  type="text"
                  name="room"
                  placeholder="e.g. Maple House"
                  required
                />
              </label>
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
            <button className="auth-submit" type="submit">
              {isSignup ? 'Create account' : 'Sign in'} <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="auth-switch">
            {isSignup ? 'Already part of a room?' : 'New to SmartRoom?'}{' '}
            <button
              type="button"
              onClick={() => setMode(isSignup ? 'login' : 'signup')}
            >
              {isSignup ? 'Sign in' : 'Create an account'}
            </button>
          </p>
          <p className="auth-demo-note">
            <span aria-hidden="true">✳</span> This is a frontend demo. Any valid
            details open the sample room; nothing is sent to a server.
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
