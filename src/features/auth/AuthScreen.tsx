import { useState } from 'react'
import type { FormEvent } from 'react'

type AuthScreenMode =
  | 'loading'
  | 'sign-in'
  | 'forgot-password'
  | 'recovery-email-sent'
  | 'password-recovery'
  | 'password-reset-success'
  | 'password-recovery-error'
  | 'pending'
  | 'suspended'
  | 'profile-missing'
  | 'error'

type AuthScreenProps = {
  mode: AuthScreenMode
  message: string
  busy: boolean
  onSignIn: (email: string, password: string) => Promise<void>
  onSignOut: () => Promise<void>
  onRetry: () => Promise<void>
  onForgotPassword: () => void
  onRequestPasswordReset: (email: string) => Promise<void>
  onUpdatePassword: (password: string) => Promise<boolean>
  onReturnToSignIn: () => Promise<void>
}

function AuthScreen({
  mode,
  message,
  busy,
  onSignIn,
  onSignOut,
  onRetry,
  onForgotPassword,
  onRequestPasswordReset,
  onUpdatePassword,
  onReturnToSignIn,
}: AuthScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [formMessage, setFormMessage] = useState('')

  const submitSignIn = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void onSignIn(email.trim(), password)
  }

  const submitRecoveryRequest = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormMessage('')
    void onRequestPasswordReset(email.trim())
  }

  const submitPasswordUpdate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFormMessage('')

    if (newPassword !== confirmPassword) {
      setFormMessage('The passwords do not match.')
      return
    }

    if (
      newPassword.length < 12 ||
      !/[a-z]/.test(newPassword) ||
      !/[A-Z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      setFormMessage('Use at least 12 characters, including uppercase, lowercase, and a number.')
      return
    }

    void onUpdatePassword(newPassword).then(updated => {
      if (updated) {
        setNewPassword('')
        setConfirmPassword('')
      }
    })
  }

  const returnToSignIn = () => {
    setNewPassword('')
    setConfirmPassword('')
    setFormMessage('')
    void onReturnToSignIn()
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
    'password-recovery-error': {
      title: 'Recovery link unavailable.',
      description: message || 'This password recovery link is invalid or expired. Request a new one.',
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
            <button
              className="auth-link"
              type="button"
              onClick={() => {
                setFormMessage('')
                setPassword('')
                onForgotPassword()
              }}
            >
              Forgot Password?
            </button>
          </>
        ) : mode === 'forgot-password' ? (
          <>
            <h1>Reset your password.</h1>
            <p className="auth-description">
              Enter your registered email address and we’ll send a secure recovery link.
            </p>
            {message && <p className="auth-error" role="alert">{message}</p>}
            <form className="auth-form" onSubmit={submitRecoveryRequest}>
              <label htmlFor="recovery-email">Email address</label>
              <input
                id="recovery-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                required
              />
              <button className="gold-button auth-submit" type="submit" disabled={busy}>
                {busy ? 'Sending…' : 'Send recovery email'}
              </button>
            </form>
            <button className="auth-link" type="button" onClick={returnToSignIn}>
              Return to sign in
            </button>
          </>
        ) : mode === 'recovery-email-sent' ? (
          <>
            <h1>Check your email.</h1>
            <p className="auth-success" role="status">
              If an account is registered with that address, a password recovery link is on its way.
            </p>
            {message && <p className="auth-error" role="alert">{message}</p>}
            <button className="auth-secondary" type="button" onClick={returnToSignIn}>
              Return to sign in
            </button>
          </>
        ) : mode === 'password-recovery' ? (
          <>
            <h1>Choose a new password.</h1>
            <p className="auth-description">
              Use at least 12 characters, including uppercase, lowercase, and a number.
            </p>
            {(formMessage || message) && (
              <p className="auth-error" role="alert">{formMessage || message}</p>
            )}
            <form className="auth-form" onSubmit={submitPasswordUpdate}>
              <label htmlFor="new-password">New Password</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={event => setNewPassword(event.target.value)}
                minLength={12}
                required
              />
              <label htmlFor="confirm-password">Confirm Password</label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                minLength={12}
                required
              />
              <button className="gold-button auth-submit" type="submit" disabled={busy}>
                {busy ? 'Updating…' : 'Update password'}
              </button>
            </form>
            <button className="auth-link" type="button" onClick={returnToSignIn}>
              Return to sign in
            </button>
          </>
        ) : mode === 'password-reset-success' ? (
          <>
            <h1>Password updated.</h1>
            <p className="auth-success" role="status">
              Your password was changed successfully. Return to sign in with your new password.
            </p>
            {message && <p className="auth-error" role="alert">{message}</p>}
            <button
              className="gold-button"
              type="button"
              onClick={returnToSignIn}
              disabled={busy}
            >
              {busy ? 'Closing recovery session…' : 'Return to sign in'}
            </button>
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
              {mode === 'password-recovery-error' && (
                <button
                  className="gold-button"
                  type="button"
                  onClick={returnToSignIn}
                  disabled={busy}
                >
                  Return to sign in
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
