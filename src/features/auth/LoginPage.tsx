import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { Logo } from '@/components/layout/Sidebar'
import { Alert, Button, Card, Field, Input } from '@/components/ui'

type Mode = 'signin' | 'signup' | 'reset'

export function LoginPage() {
  const { status, mode: authMode, signIn, signUp, sendPasswordReset } = useAuth()
  const location = useLocation()
  const [mode, setMode] = useState<Mode>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  if (authMode === 'local' || status === 'signed_in') {
    const from = (location.state as { from?: string } | null)?.from ?? '/'
    return <Navigate to={from} replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setNotice(null)
    if (mode !== 'reset' && password.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signin') await signIn(email.trim(), password)
      else if (mode === 'signup') {
        const { needsConfirmation } = await signUp(email.trim(), password)
        if (needsConfirmation) setNotice('Check your email for a confirmation link, then sign in.')
      } else {
        await sendPasswordReset(email.trim())
        setNotice('If an account exists for that email, a reset link is on its way.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err))
    } finally {
      setBusy(false)
    }
  }

  const titles: Record<Mode, string> = { signin: 'Sign in', signup: 'Create your account', reset: 'Reset your password' }

  return (
    <div className="flex min-h-full items-center justify-center bg-bg px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center justify-center gap-2">
          <Logo />
          <span className="font-serif text-2xl font-semibold text-ink">MCAT OS</span>
        </div>
        <Card className="p-6">
          <h1 className="mb-4 text-lg font-semibold text-ink">{titles[mode]}</h1>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            <Field label="Email">
              {(id) => <Input id={id} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />}
            </Field>
            {mode !== 'reset' && (
              <Field label="Password" hint={mode === 'signup' ? 'At least 8 characters.' : undefined}>
                {(id) => (
                  <Input
                    id={id}
                    type="password"
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                )}
              </Field>
            )}
            {error && <Alert tone="error">{error}</Alert>}
            {notice && <Alert tone="success">{notice}</Alert>}
            <Button type="submit" className="w-full" loading={busy} disabled={!email}>
              {mode === 'signin' ? 'Sign in' : mode === 'signup' ? 'Create account' : 'Send reset link'}
            </Button>
          </form>
          <div className="mt-4 flex flex-col gap-1 text-center text-sm">
            {mode !== 'signin' && (
              <button className="text-primary hover:underline" onClick={() => setMode('signin')}>
                Back to sign in
              </button>
            )}
            {mode === 'signin' && (
              <>
                <button className="text-primary hover:underline" onClick={() => setMode('signup')}>
                  Create an account
                </button>
                <button className="text-muted hover:text-ink hover:underline" onClick={() => setMode('reset')}>
                  Forgot password?
                </button>
              </>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
