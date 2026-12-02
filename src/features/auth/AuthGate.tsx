import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../supabase'
import AuthScreen from './AuthScreen'

type AppRole = 'super_admin' | 'teacher' | 'student'
type AccountStatus = 'pending' | 'active' | 'suspended'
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
type AuthGateMode = AuthScreenMode | 'active'
const PASSWORD_RECOVERY_REDIRECT_URL =
  'https://pcm-2083-py0kj59h8-startup-of-rhn.vercel.app/'

export type AuthenticatedProfile = {
  id: string
  role: AppRole
  account_status: AccountStatus
  full_name: string
}

type AuthenticatedRenderProps = {
  profile: AuthenticatedProfile
  onSignOut: () => Promise<void>
}

type AuthGateProps = {
  children: (auth: AuthenticatedRenderProps) => ReactNode
}

function parseProfile(value: unknown, userId: string): AuthenticatedProfile | null {
  if (typeof value !== 'object' || value === null) return null

  const record = value as Record<string, unknown>
  const role = record.role
  const accountStatus = record.account_status

  if (
    record.id !== userId ||
    (role !== 'super_admin' && role !== 'teacher' && role !== 'student') ||
    (accountStatus !== 'pending' && accountStatus !== 'active' && accountStatus !== 'suspended') ||
    typeof record.full_name !== 'string'
  ) {
    return null
  }

  return {
    id: record.id,
    role,
    account_status: accountStatus,
    full_name: record.full_name,
  }
}

function AuthGate({ children }: AuthGateProps) {
  const [mode, setMode] = useState<AuthGateMode>('loading')
  const [profile, setProfile] = useState<AuthenticatedProfile | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const requestId = useRef(0)
  const mounted = useRef(false)
  const recoverySession = useRef(false)
  const recoveryCallbackIntent = useRef(false)

  const loadProfile = useCallback(async (userId: string, currentRequestId: number) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, role, account_status, full_name')
        .eq('id', userId)
        .maybeSingle()

      if (!mounted.current || requestId.current !== currentRequestId) return

      if (error) {
        console.error('Unable to load the authenticated profile.', error)
        setMessage('We could not verify your PCM profile. Please try again.')
        setMode('error')
        return
      }

      if (!data) {
        setMessage('')
        setMode('profile-missing')
        return
      }

      const nextProfile = parseProfile(data, userId)
      if (!nextProfile) {
        console.error('The authenticated profile has an unexpected shape.')
        setMessage('We could not verify your PCM profile. Please contact an administrator.')
        setMode('error')
        return
      }

      setProfile(nextProfile)
      setMessage('')

      if (nextProfile.account_status === 'active') {
        setMode('active')
      } else {
        setMode(nextProfile.account_status)
      }
    } catch (error) {
      if (!mounted.current || requestId.current !== currentRequestId) return
      console.error('Unable to load the authenticated profile.', error)
      setMessage('We could not verify your PCM profile. Please try again.')
      setMode('error')
    }
  }, [])

  const applySession = useCallback((session: Session | null) => {
    const currentRequestId = ++requestId.current
    setProfile(null)
    setMessage('')

    if (!session) {
      setMode('sign-in')
      return
    }

    setMode('loading')
    window.setTimeout(() => {
      void loadProfile(session.user.id, currentRequestId)
    }, 0)
  }, [loadProfile])

  useEffect(() => {
    let active = true
    let authEventReceived = false
    mounted.current = true
    const queryParams = new URLSearchParams(window.location.search)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    recoveryCallbackIntent.current =
      queryParams.get('type') === 'recovery' ||
      hashParams.get('type') === 'recovery' ||
      queryParams.has('error_code') ||
      hashParams.has('error_code')

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      authEventReceived = true

      if (event === 'PASSWORD_RECOVERY') {
        recoverySession.current = true
        recoveryCallbackIntent.current = true
        requestId.current += 1
        setProfile(null)
        setMessage('')
        setMode('password-recovery')
        return
      }

      if (event === 'SIGNED_OUT') {
        recoverySession.current = false
        recoveryCallbackIntent.current = false
        applySession(null)
        return
      }

      if (recoverySession.current) {
        return
      }

      if (recoveryCallbackIntent.current) {
        if (event === 'INITIAL_SESSION' && !session) {
          setMessage('This password recovery link is invalid or expired. Request a new one.')
          setMode('password-recovery-error')
        } else if (session) {
          setMessage('We could not verify this password recovery link. Request a new one.')
          setMode('password-recovery-error')
        }
        return
      }

      applySession(session)
    })

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!active || authEventReceived) return

        if (error) {
          console.error('Unable to restore the Supabase session.', error)
          setMessage('We could not verify your session. Please try again.')
          setMode('error')
          return
        }

        if (recoveryCallbackIntent.current && !recoverySession.current) {
          setMessage('This password recovery link is invalid or expired. Request a new one.')
          setMode('password-recovery-error')
          return
        }

        applySession(data.session)
      })
      .catch(error => {
        if (!active) return
        console.error('Unable to restore the Supabase session.', error)
        setMessage('We could not verify your session. Please try again.')
        setMode('error')
      })

    return () => {
      active = false
      mounted.current = false
      requestId.current += 1
      subscription.unsubscribe()
    }
  }, [applySession])

  const signIn = useCallback(async (email: string, password: string) => {
    setBusy(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) {
        console.error('Supabase sign-in failed.', error)
        setMessage('Unable to sign in. Check your email and password, then try again.')
      }
    } catch (error) {
      console.error('Supabase sign-in failed.', error)
      setMessage('Unable to sign in right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }, [])

  const requestPasswordReset = useCallback(async (email: string) => {
    setBusy(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: PASSWORD_RECOVERY_REDIRECT_URL,
      })

      if (error) {
        console.error('Password recovery request failed.', error)
        setMessage('We could not send a recovery email. Check the address and try again.')
        return
      }

      setMode('recovery-email-sent')
    } catch (error) {
      console.error('Password recovery request failed.', error)
      setMessage('We could not send a recovery email right now. Please try again.')
    } finally {
      setBusy(false)
    }
  }, [])

  const updatePassword = useCallback(async (password: string) => {
    setBusy(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) {
        console.error('Password update failed.', error)
        setMessage('Your password could not be updated. Please try again.')
        return false
      }

      setMessage('')
      setMode('password-reset-success')
      return true
    } catch (error) {
      console.error('Password update failed.', error)
      setMessage('Your password could not be updated right now. Please try again.')
      return false
    } finally {
      setBusy(false)
    }
  }, [])

  const returnToSignIn = useCallback(async () => {
    setBusy(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      recoverySession.current = false
      recoveryCallbackIntent.current = false
      setProfile(null)
      setMode('sign-in')
    } catch (error) {
      console.error('Unable to close the password recovery session.', error)
      setMessage('We could not safely end the current session. Please try again.')
    } finally {
      setBusy(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    setBusy(true)
    setMessage('')

    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error

      setProfile(null)
      setMode('sign-in')
    } catch (error) {
      console.error('Supabase sign-out failed.', error)
      setMessage('Unable to sign out. Please try again.')
      setMode('error')
    } finally {
      setBusy(false)
    }
  }, [])

  const retrySessionCheck = useCallback(async () => {
    setBusy(true)
    setMessage('')
    setMode('loading')

    try {
      const { data, error } = await supabase.auth.getSession()
      if (error) throw error
      applySession(data.session)
    } catch (error) {
      console.error('Unable to restore the Supabase session.', error)
      setMessage('We could not verify your session. Please try again.')
      setMode('error')
    } finally {
      setBusy(false)
    }
  }, [applySession])

  const showForgotPassword = useCallback(() => {
    setMessage('')
    setMode('forgot-password')
  }, [])

  if (mode === 'active' && profile) {
    return <>{children({ profile, onSignOut: signOut })}</>
  }

  const screenMode: AuthScreenMode = mode === 'active' ? 'error' : mode
  const screenMessage =
    mode === 'active' ? 'We could not verify your PCM profile. Please try again.' : message

  return (
    <AuthScreen
      mode={screenMode}
      message={screenMessage}
      busy={busy}
      onSignIn={signIn}
      onSignOut={signOut}
      onRetry={retrySessionCheck}
      onForgotPassword={showForgotPassword}
      onRequestPasswordReset={requestPasswordReset}
      onUpdatePassword={updatePassword}
      onReturnToSignIn={returnToSignIn}
    />
  )
}

export default AuthGate
