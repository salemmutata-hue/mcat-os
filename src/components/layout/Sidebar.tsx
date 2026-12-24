import { ChevronDown, ChevronsLeft, ChevronsRight, Search, Star, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { usePins } from '@/lib/pins'
import { useVisibility } from '@/lib/visibility'
import { ALL_NAV_ITEMS, EXTRA_PAGES, groupOf, HOME_ITEM, menuPathOf, NAV_GROUPS, SANDBOX_ITEM, SETTINGS_ITEM, type NavGroup, type NavItem } from './nav'
import { openPageSearch } from './search'
import { pageTint } from './pageTint'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapsed(): void
  mobileOpen: boolean
  onCloseMobile(): void
}

const OPEN_KEY = 'mcat-os:menu-open'
/** Menu pages with other menu pages under them (/cars → /cars/traps): only exact matches light up. */
const PARENTS = new Set(ALL_NAV_ITEMS.filter((p) => p.path !== '/' && ALL_NAV_ITEMS.some((q) => q.path.startsWith(`${p.path}/`))).map((p) => p.path))
const byPath = new Map([...ALL_NAV_ITEMS, ...EXTRA_PAGES].map((i) => [i.path, i]))

/** Groups you opened (true) or closed (false) by hand; the rest follow the page you're on. */
function readOpen(): Record<string, boolean> {
  try {
    const p = JSON.parse(localStorage.getItem(OPEN_KEY) ?? '{}')
    return p && typeof p === 'object' && !Array.isArray(p) ? Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === 'boolean')) as Record<string, boolean> : {}
  } catch {
    return {}
  }
}

/**
 * The menu: Search, Home, your pinned pages, then four groups that open on
 * tap. The group of the page you're on is always open. Pages switched off in
 * Settings → Show or hide stay out of the groups (search still finds them).
 */
export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const { hidden } = useVisibility()
  const pins = usePins()
  const { pathname } = useLocation()
  const [choice, setChoice] = useState<Record<string, boolean>>(readOpen)
  const here = groupOf(pathname)?.id
  const pinned = pins.map((p) => byPath.get(p)).filter((i): i is NavItem => !!i)
  const isOpen = (id: string) => choice[id] ?? id === here

  const setOpen = (id: string, open: boolean) => {
    const next = { ...choice, [id]: open }
    localStorage.setItem(OPEN_KEY, JSON.stringify(next))
    setChoice(next)
  }
  // Moving into a group opens it, even if you closed it earlier.
  const [lastHere, setLastHere] = useState(here)
  if (here !== lastHere) {
    setLastHere(here)
    if (here && choice[here] === false) setChoice({ ...choice, [here]: true })
  }

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn('fixed inset-0 z-30 bg-black/30 transition-opacity lg:hidden', mobileOpen ? 'opacity-100' : 'pointer-events-none opacity-0')}
        onClick={onCloseMobile}
        aria-hidden
      />
      <aside
        aria-label="Main navigation"
        className={cn(
          'print:hidden fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-surface transition-[width,transform] duration-200',
          'w-72 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:translate-x-0',
          collapsed && 'lg:w-[4.25rem]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className={cn('flex h-14 items-center gap-2 border-b border-line px-4', collapsed && 'lg:justify-center lg:px-0')}>
          <Logo />
          <span className={cn('font-serif text-lg font-semibold tracking-tight text-ink', collapsed && 'lg:hidden')}>MCAT OS</span>
          <button onClick={onCloseMobile} className="ml-auto rounded-md p-1 text-muted hover:bg-surface-2 lg:hidden" aria-label="Close menu">
            <X className="size-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <button
            onClick={() => { onCloseMobile(); openPageSearch() }}
            className={cn('mb-2 flex w-full items-center gap-3 rounded-lg border border-line bg-surface-2/60 px-3 py-2 text-sm text-muted hover:border-primary/40 hover:text-ink', collapsed && 'lg:justify-center lg:border-transparent lg:bg-transparent lg:px-0')}
            aria-label="Search pages"
            title="Search pages (Ctrl K)"
          >
            <Search className="size-[18px] shrink-0" aria-hidden />
            <span className={cn('flex-1 text-left', collapsed && 'lg:sr-only')}>Search pages</span>
            <kbd className={cn('hidden rounded border border-line px-1.5 text-[10px] font-medium lg:inline', collapsed && 'lg:hidden')}>Ctrl K</kbd>
          </button>

          <SidebarLink item={HOME_ITEM} collapsed={collapsed} onNavigate={onCloseMobile} />

          <div className="mb-3 mt-3">
            <p className={cn('mb-1 flex items-center gap-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/80', collapsed && 'lg:sr-only')}>
              <Star className="size-3 fill-current text-accent" aria-hidden /> Pinned
            </p>
            {pinned.length ? (
              <ul className="space-y-0.5">
                {pinned.map((item) => (
                  <li key={item.path}><SidebarLink item={item} collapsed={collapsed} onNavigate={onCloseMobile} colored /></li>
                ))}
              </ul>
            ) : (
              <p className={cn('px-3 text-xs text-muted', collapsed && 'lg:hidden')}>Tap ☆ on any page or in search to pin it here.</p>
            )}
          </div>

          <ul className="space-y-1">
            {NAV_GROUPS.map((group) => (
              <li key={group.id}>
                <Group
                  group={group}
                  hidden={hidden}
                  open={isOpen(group.id)}
                  current={here === group.id}
                  collapsed={collapsed}
                  onToggle={() => {
                    if (!collapsed) return setOpen(group.id, !isOpen(group.id))
                    setOpen(group.id, true)
                    onToggleCollapsed()
                  }}
                  onNavigate={onCloseMobile}
                />
              </li>
            ))}
          </ul>
        </nav>

        <div className="border-t border-line px-2 py-2">
          <SidebarLink item={SANDBOX_ITEM} collapsed={collapsed} onNavigate={onCloseMobile} />
          <SidebarLink item={SETTINGS_ITEM} collapsed={collapsed} onNavigate={onCloseMobile} />
          <button
            onClick={onToggleCollapsed}
            className="mt-1 hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface-2 hover:text-ink lg:flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronsRight className="mx-auto size-4" /> : <ChevronsLeft className="size-4" />}
            {!collapsed && <span>Collapse</span>}
          </button>
        </div>
      </aside>
    </>
  )
}

function Group({ group, hidden, open, current, collapsed, onToggle, onNavigate }: {
  group: NavGroup
  hidden: string[]
  open: boolean
  current: boolean
  collapsed: boolean
  onToggle(): void
  onNavigate(): void
}) {
  const t = pageTint(group.items[0].path)
  const sections = group.sections.map((s) => ({ ...s, items: s.items.filter((i) => !hidden.includes(i.path)) })).filter((s) => s.items.length)
  const count = sections.reduce((a, s) => a + s.items.length, 0)
  const Icon = group.icon
  const showItems = open && !collapsed
  return (
    <div className={cn('rounded-xl', showItems && 'bg-surface-2/50 pb-1')}>
      <button
        onClick={onToggle}
        aria-expanded={showItems}
        title={collapsed ? group.label : undefined}
        className={cn('flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left hover:bg-surface-2', collapsed && 'lg:justify-center lg:px-0', current && !showItems && 'bg-surface-2')}
      >
        <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg', t.soft, t.ink)}><Icon className="size-[18px]" aria-hidden /></span>
        <span className={cn('min-w-0 flex-1', collapsed && 'lg:sr-only')}>
          <span className="block text-sm font-semibold text-ink">{group.label}</span>
          <span className="block truncate text-[11px] text-muted">{group.blurb}</span>
        </span>
        <span className={cn('flex items-center gap-1 text-muted', collapsed && 'lg:hidden')}>
          <span className="text-[11px]">{count}</span>
          <ChevronDown className={cn('size-4 transition-transform', showItems && 'rotate-180')} aria-hidden />
        </span>
      </button>
      {showItems && (
        <div className="mt-0.5 px-1">
          {sections.map((s) => (
            <div key={s.label} className="mt-1.5">
              <p className={cn('mb-0.5 px-3 text-[10px] font-semibold uppercase tracking-wider', t.ink)}>{s.label}</p>
              <ul className="space-y-0.5">
                {s.items.map((item) => (
                  <li key={item.path}><SidebarLink item={item} collapsed={false} onNavigate={onNavigate} /></li>
                ))}
              </ul>
            </div>
          ))}
          {count === 0 && <p className="px-3 py-1 text-xs text-muted">All pages here are hidden (Settings → Show or hide). Search still finds them.</p>}
        </div>
      )}
    </div>
  )
}

function SidebarLink({ item, collapsed, onNavigate, colored }: { item: NavItem; collapsed: boolean; onNavigate(): void; colored?: boolean }) {
  const Icon = item.icon
  const t = pageTint(item.path)
  // A combined page stays lit on all its tabs.
  const onTab = menuPathOf(useLocation().pathname) === item.path
  return (
    <NavLink
      to={item.path}
      end={item.path === '/' || PARENTS.has(item.path)}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive: exact }) => {
        const isActive = exact || onTab
        return cn(
          'group flex items-center gap-3 rounded-lg px-3 py-1.5 text-sm transition-colors',
          isActive ? 'bg-primary-soft font-medium text-primary' : 'text-muted hover:bg-surface hover:text-ink',
          collapsed && 'lg:justify-center lg:px-0',
        )
      }}
    >
      <Icon className={cn('size-[18px] shrink-0', colored && t.ink)} aria-hidden />
      <span className={cn('truncate', collapsed && 'lg:sr-only')}>{item.label}</span>
      {item.status === 'planned' && (
        <span className={cn('ml-auto size-1.5 rounded-full bg-line group-hover:bg-muted/40', collapsed && 'lg:hidden')} title="Planned" aria-hidden />
      )}
    </NavLink>
  )
}

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
      <rect width="32" height="32" rx="8" className="fill-forest-700 dark:fill-forest-600" />
      <path d="M8 22V10l8 7 8-7v12" fill="none" stroke="#d4b26a" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
