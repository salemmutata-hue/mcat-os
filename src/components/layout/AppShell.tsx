import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { ScratchPad } from '@/features/scratch/ScratchPad'
import { MusicDock } from '@/features/music/MusicDock'
import { useSyncMusic } from '@/features/music/spotify'
import { SandboxBanner } from '@/features/sandbox/SandboxBanner'
import { useData } from '@/data/DataProvider'
import { useSyncPersonal } from '@/lib/personalize'
import { useShown, useSyncVisibility } from '@/lib/visibility'
import { useSyncRewards } from '@/features/rewards/store'
import { usePipelineAutoRun } from '@/features/pipeline/autoRun'
import { useDayState } from '@/features/day/store'
import { SplitScreen } from '@/features/split/SplitScreen'
import { herePath, isEmbedded, MSG_WHERE, OPEN_EVENT, readSplit, safePath, writeSplit, type SplitSide, type SplitState } from '@/features/split/split'
import { noteVisit, useSyncPins } from '@/lib/pins'
import { navItemFor } from './nav'
import { PageFrame } from './PageFrame'
import { PageSearch } from './PageSearch'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

/** Only downloaded while the day's routine is running. */
const DayBar = lazy(async () => ({ default: (await import('@/features/day/DayBar')).DayBar }))

const COLLAPSE_KEY = 'mcat-os:sidebar-collapsed'

export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { mode } = useAuth()
  const { repo } = useData()
  useSyncPersonal(repo)
  useSyncVisibility(repo)
  useSyncPins(repo)
  useSyncRewards(repo)
  useSyncMusic(repo)
  const embedded = isEmbedded()
  usePipelineAutoRun(repo, mode === 'supabase' && !embedded)
  // Inside one side of the split: no music or scratch pad (the page around it has them).
  const scratch = useShown('scratch') && !embedded
  const music = useShown('music') && !embedded
  const day = useDayState().current
  const split = useSplit(embedded)
  const { pathname } = useLocation()
  useEffect(() => {
    const item = navItemFor(pathname)
    if (item && item.path !== '/') noteVisit(item.path)
  }, [pathname])

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      return !c
    })
  }

  if (split.state) {
    return (
      <>
        <SplitScreen state={split.state} onChange={split.set} onClose={split.close} />
        {music && <MusicDock />}
      </>
    )
  }

  return (
    <div className="flex min-h-full">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-surface focus:p-2">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggle} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        {mode === 'local' && !embedded && (
          <div className="print:hidden border-b border-accent/30 bg-accent-soft px-4 py-2 text-center text-xs text-ink sm:px-6">
            <strong>Local mode:</strong> data is saved only in this browser and is not synced or backed up.{' '}
            <Link to="/settings#integrations" className="font-medium text-accent underline underline-offset-2">
              Connect Supabase
            </Link>
          </div>
        )}
        <SandboxBanner />
        <Topbar onOpenMobile={() => setMobileOpen(true)} onSplit={embedded ? undefined : () => split.open('/beside')} />
        {day && !embedded && pathname !== '/' && <Suspense fallback={null}><DayBar id={day} /></Suspense>}
        <main id="main" className="@container mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          <PageFrame><Outlet /></PageFrame>
        </main>
      </div>
      {scratch && <ScratchPad />}
      {music && <MusicDock />}
      <PageSearch />
    </div>
  )
}

/**
 * The two-sided view. Outside a frame it holds the split; inside one side it
 * tells the page around it where this side has moved to.
 */
function useSplit(embedded: boolean) {
  const location = useLocation()
  const navigate = useNavigate()
  const [state, setState] = useState<SplitState | null>(() => (embedded ? null : readSplit()))
  const here = herePath(location)

  const set = useCallback((s: SplitState) => {
    setState(s)
    writeSplit(s)
  }, [])

  const open = useCallback((url: string) => {
    const right = safePath(url)
    if (!right) return
    set({ left: herePath(window.location), right, ratio: 0.5 })
  }, [set])

  const close = useCallback((keep: SplitSide) => {
    const url = state?.[keep]
    setState(null)
    writeSplit(null)
    if (url) navigate(url)
  }, [navigate, state])

  useEffect(() => {
    if (embedded) return
    const onOpen = (e: Event) => open(String((e as CustomEvent<{ url: string }>).detail?.url ?? ''))
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [embedded, open])

  useEffect(() => {
    if (embedded) window.parent.postMessage({ type: MSG_WHERE, url: here }, window.location.origin)
  }, [embedded, here])

  return { state, set, open, close }
}
