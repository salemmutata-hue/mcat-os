import { Search, Star, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { setPinned, usePins, useRecentPages } from '@/lib/pins'
import { useVisibility } from '@/lib/visibility'
import { groupOf, SEARCHABLE_PAGES, type NavItem } from './nav'
import { pageTint } from './pageTint'
import { searchPages } from './search'

const OPEN_EVENT = 'mcat-os:open-search'

/** Opens the page search from anywhere (menu button, Home, top bar). */
export function openPageSearch() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

const byPath = new Map(SEARCHABLE_PAGES.map((p) => [p.path, p]))
const known = (paths: string[]) => paths.map((p) => byPath.get(p)).filter((p): p is NavItem => !!p)

/** Search every page by name or what it does. Ctrl+K / ⌘K anywhere. */
export function PageSearch() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const { repo } = useData()
  const pins = usePins()
  const recent = useRecentPages()
  const { hidden } = useVisibility()

  useEffect(() => {
    const show = () => { setOpen(true); setQuery(''); setActive(0) }
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        show()
      }
    }
    window.addEventListener(OPEN_EVENT, show)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener(OPEN_EVENT, show)
      window.removeEventListener('keydown', onKey)
    }
  }, [])

  useEffect(() => {
    if (open) input.current?.focus()
  }, [open])

  const sections = useMemo(() => {
    if (query.trim()) return [{ label: null as string | null, items: searchPages(query, SEARCHABLE_PAGES).slice(0, 12) }]
    const pinned = known(pins)
    const lately = known(recent).filter((p) => !pins.includes(p.path)).slice(0, 5)
    return [
      { label: 'Pinned', items: pinned },
      { label: 'Recently opened', items: lately },
    ].filter((s) => s.items.length)
  }, [query, pins, recent])
  const flat = sections.flatMap((s) => s.items)

  if (!open) return null
  const close = () => setOpen(false)
  const go = (item: NavItem | undefined) => {
    if (!item) return
    close()
    navigate(item.path)
  }

  let index = -1
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 p-3 pt-[10vh] sm:p-6 sm:pt-[12vh]" onMouseDown={(e) => { if (e.target === e.currentTarget) close() }}>
      <div role="dialog" aria-modal="true" aria-label="Search pages" className="flex max-h-[75vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl">
        <div className="flex items-center gap-2 border-b border-line px-4">
          <Search className="size-5 shrink-0 text-muted" aria-hidden />
          <input
            ref={input}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setActive(0) }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') close()
              else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(flat.length - 1, a + 1)) }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
              else if (e.key === 'Enter') { e.preventDefault(); go(flat[active]) }
            }}
            placeholder="Search pages: cards, CARS, mistakes, brain…"
            aria-label="Search pages"
            role="combobox"
            aria-expanded="true"
            aria-controls="page-search-results"
            aria-activedescendant={flat[active] ? `page-search-${active}` : undefined}
            className="h-14 min-w-0 flex-1 bg-transparent text-base text-ink placeholder:text-muted focus:outline-none"
          />
          <button onClick={close} className="rounded-md p-1.5 text-muted hover:bg-surface-2 hover:text-ink" aria-label="Close search"><X className="size-5" /></button>
        </div>
        <div id="page-search-results" role="listbox" aria-label="Pages" className="overflow-y-auto p-2">
          {flat.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-muted">
              {query.trim() ? `No page matches “${query.trim()}”. Try a shorter word.` : 'Type to find any page. Pin the ones you use most with the star.'}
            </p>
          )}
          {sections.map((s) => (
            <div key={s.label ?? 'results'} className="mb-1">
              {s.label && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">{s.label}</p>}
              <ul>
                {s.items.map((item) => {
                  index += 1
                  const i = index
                  const t = pageTint(item.path)
                  const Icon = item.icon
                  const pinned = pins.includes(item.path)
                  const group = groupOf(item.path)
                  return (
                    <li key={item.path} id={`page-search-${i}`} role="option" aria-selected={i === active} className={cn('flex items-center gap-1 rounded-xl', i === active && 'bg-surface-2')} onMouseEnter={() => setActive(i)}>
                      <button onClick={() => go(item)} className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2 text-left">
                        <span className={cn('grid size-9 shrink-0 place-items-center rounded-lg', t.soft, t.ink)}><Icon className="size-[18px]" aria-hidden /></span>
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-2">
                            <span className="truncate text-sm font-medium text-ink">{item.label}</span>
                            {hidden.includes(item.path) && <span className="shrink-0 rounded-full bg-surface-2 px-1.5 py-0.5 text-[10px] text-muted">hidden in menu</span>}
                          </span>
                          <span className="block truncate text-xs text-muted">{group ? `${group.emoji} ${group.label} · ` : ''}{item.summary}</span>
                        </span>
                      </button>
                      <button
                        onClick={() => setPinned(repo, item.path, !pinned)}
                        className={cn('mr-1 rounded-md p-2 hover:bg-surface', pinned ? 'text-accent' : 'text-muted hover:text-ink')}
                        aria-label={pinned ? `Unpin ${item.label}` : `Pin ${item.label}`}
                        aria-pressed={pinned}
                        title={pinned ? 'Unpin' : 'Pin to menu and Home'}
                      >
                        <Star className={cn('size-4', pinned && 'fill-current')} />
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </div>
        <p className="hidden border-t border-line px-4 py-2 text-xs text-muted sm:block">↑ ↓ to move · Enter to open · Esc to close · Ctrl K or ⌘ K opens this anywhere</p>
      </div>
    </div>
  )
}
