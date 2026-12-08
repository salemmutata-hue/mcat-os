import type { Session, User } from '@supabase/supabase-js'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { LOCAL_USER_ID } from '@/data/localRepository'
import { env } from '@/lib/env'
import { getSupabase } from '@/lib/supabase'

/**
 * Authentication architecture:
 * - With Supabase keys: email + password accounts via Supabase Auth. The
 *   session is persisted by supabase-js and refreshed automatically.
 * - Without keys ("local mode"): a single local user, no sign-in, data kept in
 *   this browser only. The UI says so clearly.
 */
export type AuthMode = 'supabase' | 'local'
export type AuthStatus = 'loading' | 'signed_out' | 'signed_in'

export interface AppUser {
  id: string
  email: string | null
}

interface AuthContextValue {
  mode: AuthMode
  status: AuthStatus
  user: AppUser | null
  signIn(email: string, password: string): Promise<void>
  signUp(email: string, password: string): Promise<{ needsConfirmation: boolean }>
  sendPasswordReset(email: string): Promise<void>
  updatePassword(password: string): Promise<void>
  signOut(): Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toAppUser(u: User | null | undefined): AppUser | null {
  return u ? { id: u.id, email: u.email ?? null } : null
}

function requireClient() {
  const sb = getSupabase()
  if (!sb) throw new Error('Supabase is not configured, so accounts are unavailable in local mode.')
  return sb
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const mode: AuthMode = env.hasSupabase ? 'supabase' : 'local'
  const [session, setSession] = useState<Session | null>(null)
  const [status, setStatus] = useState<AuthStatus>(mode === 'local' ? 'signed_in' : 'loading')

  useEffect(() => {
    const sb = getSupabase()
    if (!sb) return
    let active = true
    sb.auth.getSession().then(({ data, error }) => {
      if (!active) return
      if (error) console.error('Could not restore session', error)
      setSession(data.session)
      setStatus(data.session ? 'signed_in' : 'signed_out')
    })
    const { data: sub } = sb.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      setStatus(s ? 'signed_in' : 'signed_out')
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const value = useMemo<AuthContextValue>(() => {
    const user: AppUser | null = mode === 'local' ? { id: LOCAL_USER_ID, email: null } : toAppUser(session?.user)
    return {
      mode,
      status,
      user,
      async signIn(email, password) {
        const { error } = await requireClient().auth.signInWithPassword({ email, password })
        if (error) throw new Error(friendlyAuthError(error.message))
      },
      async signUp(email, password) {
        const { data, error } = await requireClient().auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        })
        if (error) throw new Error(friendlyAuthError(error.message))
        return { needsConfirmation: !data.session }
      },
      async sendPasswordReset(email) {
        const { error } = await requireClient().auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/settings?reset=1`,
        })
        if (error) throw new Error(friendlyAuthError(error.message))
      },
      async updatePassword(password) {
        const { error } = await requireClient().auth.updateUser({ password })
        if (error) throw new Error(friendlyAuthError(error.message))
      },
      async signOut() {
        const sb = getSupabase()
        if (!sb) return
        const { error } = await sb.auth.signOut()
        if (error) throw new Error(error.message)
      },
    }
  }, [mode, status, session])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}

export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials')) return 'That email and password do not match an account.'
  if (m.includes('email not confirmed')) return 'Please confirm your email first. Check your inbox for the link.'
  if (m.includes('rate limit')) return 'Too many attempts. Please wait a few minutes and try again.'
  if (m.includes('password should be')) return 'Password is too short. Use at least 8 characters.'
  if (m.includes('failed to fetch') || m.includes('network')) return 'Could not reach the server. Check your connection.'
  return message
}
