import { useState } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { ScratchPad } from '@/features/scratch/ScratchPad'
import { MusicDock } from '@/features/music/MusicDock'
import { useSyncMusic } from '@/features/music/spotify'
import { SandboxBanner } from '@/features/sandbox/SandboxBanner'
import { useData } from '@/data/DataProvider'
import { useSyncPersonal } from '@/lib/personalize'
import { useShown, useSyncVisibility } from '@/lib/visibility'
import { useSyncRewards } from '@/features/rewards/store'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'

const COLLAPSE_KEY = 'mcat-os:sidebar-collapsed'

export function AppShell() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSE_KEY) === '1')
  const [mobileOpen, setMobileOpen] = useState(false)
  const { mode } = useAuth()
  const { repo } = useData()
  useSyncPersonal(repo)
  useSyncVisibility(repo)
  useSyncRewards(repo)
  useSyncMusic(repo)
  const scratch = useShown('scratch')
  const music = useShown('music')

  const toggle = () => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSE_KEY, c ? '0' : '1')
      return !c
    })
  }

  return (
    <div className="flex min-h-full">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded focus:bg-surface focus:p-2">
        Skip to content
      </a>
      <Sidebar collapsed={collapsed} onToggleCollapsed={toggle} mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        {mode === 'local' && (
          <div className="border-b border-accent/30 bg-accent-soft px-4 py-2 text-center text-xs text-ink sm:px-6">
            <strong>Local mode:</strong> data is saved only in this browser and is not synced or backed up.{' '}
            <Link to="/settings#integrations" className="font-medium text-accent underline underline-offset-2">
              Connect Supabase
            </Link>
          </div>
        )}
        <SandboxBanner />
        <Topbar onOpenMobile={() => setMobileOpen(true)} />
        <main id="main" className="@container mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          <Outlet />
        </main>
      </div>
      {scratch && <ScratchPad />}
      {music && <MusicDock />}
    </div>
  )
}
