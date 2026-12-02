import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../../supabase'
import AuthScreen from './AuthScreen'

type AppRole = 'super_admin' | 'teacher' | 'student'
type AccountStatus = 'pending' | 'active' | 'suspended'
type AuthScreenMode = 'loading' | 'sign-in' | 'pending' | 'suspended' | 'profile-missing' | 'error'
type AuthGateMode = AuthScreenMode | 'active'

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

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventReceived = true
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
    />
  )
}

export default AuthGate
