import { Columns2, LogOut, Menu, Monitor, Moon, Sun } from 'lucide-react'
import { useState } from 'react'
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
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-line bg-bg/85 px-4 backdrop-blur sm:px-6">
      <button onClick={onOpenMobile} className="-ml-1 rounded-md p-1.5 text-muted hover:bg-surface-2 lg:hidden" aria-label="Open menu">
        <Menu className="size-5" />
      </button>
      <div className="flex min-w-0 flex-1 items-center gap-2"><LevelPill /><FocusRunner />{mode === 'supabase' && user && <NudgePill />}</div>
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
