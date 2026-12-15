import { ChevronsLeft, ChevronsRight, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/cn'
import { useVisibility } from '@/lib/visibility'
import { NAV_GROUPS, SANDBOX_ITEM, SETTINGS_ITEM, type NavItem } from './nav'

interface SidebarProps {
  collapsed: boolean
  onToggleCollapsed(): void
  mobileOpen: boolean
  onCloseMobile(): void
}

export function Sidebar({ collapsed, onToggleCollapsed, mobileOpen, onCloseMobile }: SidebarProps) {
  const { hidden } = useVisibility()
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
          'fixed inset-y-0 left-0 z-40 flex flex-col border-r border-line bg-surface transition-[width,transform] duration-200',
          'w-64 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0',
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
          {NAV_GROUPS.map((group) => ({ ...group, items: group.items.filter((i) => i.path === '/' || !hidden.includes(i.path)) })).filter((g) => g.items.length).map((group) => (
            <div key={group.label} className="mb-4">
              <p className={cn('mb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/80', collapsed && 'lg:sr-only')}>
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.path}>
                    <SidebarLink item={item} collapsed={collapsed} onNavigate={onCloseMobile} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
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

function SidebarLink({ item, collapsed, onNavigate }: { item: NavItem; collapsed: boolean; onNavigate(): void }) {
  const Icon = item.icon
  return (
    <NavLink
      to={item.path}
      end={item.path === '/'}
      onClick={onNavigate}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cn(
          'group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
          isActive ? 'bg-primary-soft font-medium text-primary' : 'text-muted hover:bg-surface-2 hover:text-ink',
          collapsed && 'lg:justify-center lg:px-0',
        )
      }
    >
      <Icon className="size-[18px] shrink-0" aria-hidden />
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
