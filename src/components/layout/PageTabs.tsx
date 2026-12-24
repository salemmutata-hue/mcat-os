import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { hubOf } from './nav'

/** The shared title and tabs of a combined page (see HUBS in nav.ts). Each tab is its own address. */
export function PageTabs() {
  const { pathname } = useLocation()
  const hub = hubOf(pathname)
  if (!hub) return null
  return (
    <div className="mb-5 print:hidden">
      {/* Home greets you by name instead. */}
      {hub.title !== 'Home' && <h1 className="mb-3 font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{hub.title}</h1>}
      <nav aria-label={`${hub.title} tabs`} className="flex gap-1 rounded-xl border border-line bg-surface p-1 sm:inline-flex">
        {hub.tabs.map((t) => (
          <NavLink
            key={t.path}
            to={t.path}
            end
            className={({ isActive }) => cn(
              'flex flex-1 items-center justify-center rounded-lg px-2 py-1.5 text-center text-sm leading-tight sm:flex-none sm:px-4',
              isActive ? 'bg-primary-soft font-semibold text-primary' : 'text-muted hover:bg-surface-2 hover:text-ink',
            )}
          >
            {t.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
