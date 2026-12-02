import { useState } from 'react'
import type { FormEvent } from 'react'

type AuthScreenMode = 'loading' | 'sign-in' | 'pending' | 'suspended' | 'profile-missing' | 'error'

type AuthScreenProps = {
  mode: AuthScreenMode
  message: string
  busy: boolean
  onSignIn: (email: string, password: string) => Promise<void>
  onSignOut: () => Promise<void>
  onRetry: () => Promise<void>
}

function AuthScreen({
  mode,
  message,
  busy,
  onSignIn,
  onSignOut,
  onRetry,
}: AuthScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const submitSignIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void onSignIn(email.trim(), password)
  }

  if (mode === 'loading') {
    return (
      <main className="auth-page" aria-live="polite">
        <section className="auth-card auth-loading">
          <div className="auth-brand">
            <div className="brand-icon">P</div>
          </div>
          <span className="eyebrow">PCM 2083 · SECURE ACCESS</span>
          <div className="auth-spinner" aria-hidden="true" />
          <p>Checking your account…</p>
        </section>
      </main>
    )
  }

  const accessMessage = {
    pending: {
      title: 'Account pending approval.',
      description: 'Your account is not active yet. Please contact your department administrator.',
    },
    suspended: {
      title: 'Account suspended.',
      description: 'Access to PCM 2083 is currently suspended. Please contact your administrator.',
    },
    'profile-missing': {
      title: 'Profile not found.',
      description: 'We could not find a PCM profile for this account. Please contact your administrator.',
    },
    error: {
      title: 'We could not verify your account.',
      description: message || 'Please try again or contact your administrator.',
    },
  } as const

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="brand-icon">P</div>
          <div>
            <strong>PCM 2083</strong>
            <span>PRANITA ACADEMY</span>
          </div>
        </div>

        <span className="eyebrow">PCM 2083 · SECURE ACCESS</span>

        {mode === 'sign-in' ? (
          <>
            <h1>Welcome back.</h1>
            <p className="auth-description">Sign in to continue to your academic community.</p>

            {message && <p className="auth-error" role="alert">{message}</p>}

            <form className="auth-form" onSubmit={submitSignIn}>
              <label htmlFor="auth-email">Email address</label>
              <input
                id="auth-email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />

              <label htmlFor="auth-password">Password</label>
              <input
                id="auth-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={event => setPassword(event.target.value)}
                required
              />

              <button className="gold-button auth-submit" type="submit" disabled={busy}>
                {busy ? 'Signing in…' : 'Sign in'}
              </button>
            </form>
          </>
        ) : (
          <>
            <h1>{accessMessage[mode].title}</h1>
            <p className="auth-description">{accessMessage[mode].description}</p>

            <div className="auth-actions">
              {(mode === 'error' || mode === 'pending') && (
                <button
                  className="gold-button"
                  type="button"
                  onClick={() => void onRetry()}
                  disabled={busy}
                >
                  {busy ? 'Checking…' : mode === 'pending' ? 'Check approval status' : 'Try again'}
                </button>
              )}
              <button
                className="auth-secondary"
                type="button"
                onClick={() => void onSignOut()}
                disabled={busy}
              >
                {busy ? 'Please wait…' : 'Sign out'}
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export default AuthScreen
