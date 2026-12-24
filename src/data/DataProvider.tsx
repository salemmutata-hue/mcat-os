import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useAuth } from '@/auth/AuthProvider'
import { getSupabase } from '@/lib/supabase'
import { LocalRepository } from './localRepository'
import type { Repository } from './repository'
import { SupabaseRepository } from './supabaseRepository'
import { shareReads } from './shareReads'
import { isSandboxOn, onSandboxChange, sandboxDbKey } from './sandbox'
import { SandboxRepository } from './sandboxRepository'

interface DataContextValue {
  repo: Repository
  /** Increments after any mutation so queries refetch. */
  version: number
  invalidate: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children, repository }: { children: ReactNode; repository?: Repository }) {
  const { user, mode } = useAuth()
  const [version, setVersion] = useState(0)
  const [sandbox, setSandbox] = useState(() => isSandboxOn())
  useEffect(() => onSandboxChange(() => setSandbox(isSandboxOn())), [])

  // Keyed on the user id, not the user object: Supabase hands out a new user
  // object on every token refresh and when the tab regains focus, which made
  // a new repository and restarted every loading page (slow ones never finished).
  const userId = user?.id ?? null
  const repo = useMemo<Repository>(() => {
    if (repository) return repository
    const sb = getSupabase()
    const real = mode === 'supabase' && sb && userId ? shareReads(new SupabaseRepository(sb, userId)) : new LocalRepository()
    // Sandbox mode: test activity goes to a separate store; real stats stay untouched.
    return sandbox ? new SandboxRepository(real, sandboxDbKey(userId)) : real
  }, [repository, mode, userId, sandbox])

  const invalidate = useCallback(() => setVersion((v) => v + 1), [])
  const value = useMemo(() => ({ repo, version, invalidate }), [repo, version, invalidate])
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside <DataProvider>')
  return ctx
}

export interface QueryState<T> {
  data: T | undefined
  error: Error | null
  loading: boolean
  reload: () => void
}

/**
 * Minimal data-loading hook: runs `fn` against the repository and re-runs it
 * whenever data is invalidated or `key` changes.
 */
export function useRepoQuery<T>(key: string, fn: (repo: Repository) => Promise<T>): QueryState<T> {
  const { repo, version, invalidate } = useData()
  const [state, setState] = useState<{ data: T | undefined; error: Error | null; loading: boolean }>({
    data: undefined,
    error: null,
    loading: true,
  })

  useEffect(() => {
    let cancelled = false
    setState((s) => ({ ...s, loading: true }))
    fn(repo).then(
      (data) => !cancelled && setState({ data, error: null, loading: false }),
      (error: unknown) =>
        !cancelled &&
        setState((s) => ({ data: s.data, error: error instanceof Error ? error : new Error(String(error)), loading: false })),
    )
    return () => {
      cancelled = true
    }
    // fn is intentionally excluded: callers pass inline lambdas; `key` captures their inputs.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [repo, version, key])

  return { ...state, reload: invalidate }
}

/** Wraps a mutation: tracks pending/error and invalidates queries on success. */
export function useMutation<A extends unknown[], R>(fn: (repo: Repository, ...args: A) => Promise<R>) {
  const { repo, invalidate } = useData()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(
    async (...args: A): Promise<R | undefined> => {
      setPending(true)
      setError(null)
      try {
        const result = await fn(repo, ...args)
        invalidate()
        return result
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e))
        return undefined
      } finally {
        setPending(false)
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [repo, invalidate],
  )

  return { run, pending, error, clearError: () => setError(null) }
}
