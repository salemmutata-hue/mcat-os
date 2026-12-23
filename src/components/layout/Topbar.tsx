import { Columns2, LogOut, Menu, Monitor, Moon, Search, Star, Sun } from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { setPinned, usePins } from '@/lib/pins'
import { navItemFor } from './nav'
import { openPageSearch } from './search'
import { useAuth } from '@/auth/AuthProvider'
import { LevelPill } from '@/features/fun/LevelPill'
import { FocusRunner } from '@/features/focus/FocusRunner'
import { NudgePill } from '@/features/buddy/NudgePill'
import { useTheme, type ThemePreference } from '@/theme/ThemeProvider'

export function Topbar({ onOpenMobile, onSplit }: { onOpenMobile(): void; onSplit?: () => void }) {
  const { user, mode, signOut } = useAuth()
  const { preference, setPreference } = useTheme()
  const [signOutError, setSignOutError] = useState<string | null>(null)

  const next: Record<ThemePreference, ThemePreference> = { light: 'dark', dark: 'system', system: 'light' }
  const ThemeIcon = preference === 'light' ? Sun : preference === 'dark' ? Moon : Monitor

  return (
    <header className="print:hidden sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-bg/85 px-4 backdrop-blur sm:px-6">
      <button onClick={onOpenMobile} className="-ml-1 rounded-md p-1.5 text-muted hover:bg-surface-2 lg:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </button>
      <div className="flex min-w-0 flex-1 items-center gap-2"><LevelPill /><FocusRunner />{mode === 'supabase' && user && <NudgePill />}</div>
      <PinThisPage />
      <button
        onClick={openPageSearch}
        className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink"
        aria-label="Search pages"
        title="Search pages (Ctrl K)"
      >
        <Search className="size-[18px]" />
      </button>
      {onSplit && (
        <button
          onClick={onSplit}
          className="flex items-center gap-1.5 rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink"
          aria-label="Side by side: open a second page next to this one"
          title="Side by side"
        >
          <Columns2 className="size-[18px]" /><span className="hidden text-sm md:inline">Side by side</span>
        </button>
      )}
      <button
        onClick={() => setPreference(next[preference])}
        className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink"
        aria-label={`Theme: ${preference}. Switch to ${next[preference]}`}
        title={`Theme: ${preference}`}
      >
        <ThemeIcon className="size-[18px]" />
      </button>
      {mode === 'supabase' && user && (
        <>
          <span className="hidden max-w-48 truncate text-sm text-muted sm:inline">{user.email}</span>
          <button
            onClick={() => signOut().catch((e: Error) => setSignOutError(e.message))}
            className="rounded-md p-2 text-muted hover:bg-surface-2 hover:text-ink"
            aria-label="Sign out"
            title={signOutError ?? 'Sign out'}
          >
            <LogOut className="size-[18px]" />
          </button>
        </>
      )}
    </header>
  )
}

/** ☆ in the top bar: pin or unpin the page you're on. */
function PinThisPage() {
  const { pathname } = useLocation()
  const { repo } = useData()
  const pins = usePins()
  const item = navItemFor(pathname)
  if (!item || item.path === '/' || item.path !== pathname) return null
  const pinned = pins.includes(item.path)
  return (
    <button
      onClick={() => setPinned(repo, item.path, !pinned)}
      className={cn('rounded-md p-2 hover:bg-surface-2', pinned ? 'text-accent' : 'text-muted hover:text-ink')}
      aria-label={pinned ? `Unpin ${item.label}` : `Pin ${item.label} to the menu and Home`}
      aria-pressed={pinned}
      title={pinned ? 'Pinned (tap to unpin)' : 'Pin this page'}
    >
      <Star className={cn('size-[18px]', pinned && 'fill-current')} />
    </button>
  )
}
