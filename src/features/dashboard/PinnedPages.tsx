import { ArrowDown, ArrowUp, Pencil, Plus, Star, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { EXTRA_PAGES, ALL_NAV_ITEMS, NAV_GROUPS, type NavItem } from '@/components/layout/nav'
import { openPageSearch } from '@/components/layout/PageSearch'
import { pageTint } from '@/components/layout/pageTint'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { movePin, setPinned, usePins } from '@/lib/pins'

const byPath = new Map([...ALL_NAV_ITEMS, ...EXTRA_PAGES].map((i) => [i.path, i]))

/** Your pinned pages as big colourful tiles, plus the four menu groups one tap away. */
export function PinnedPages() {
  const { repo } = useData()
  const pins = usePins()
  const [editing, setEditing] = useState(false)
  const items = pins.map((p) => byPath.get(p)).filter((i): i is NavItem => !!i)
  return (
    <Card>
      <CardHeader
        title="Pinned pages"
        icon={<Star className="size-4 fill-current text-accent" />}
        description="Your favourites. Pin any page with ☆ at the top of the page or in search."
        action={items.length > 0 && (
          <button onClick={() => setEditing((e) => !e)} className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline" aria-pressed={editing}>
            <Pencil className="size-3.5" aria-hidden /> {editing ? 'Done' : 'Edit'}
          </button>
        )}
      />
      <CardBody className="space-y-4 pt-0">
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {items.map((item, i) => {
            const t = pageTint(item.path)
            const Icon = item.icon
            return (
              <li key={item.path} className="relative">
                <Link to={item.path} className={cn('flex h-full flex-col gap-2 rounded-xl border-b-4 p-3 transition-transform hover:-translate-y-0.5', t.soft, t.border)}>
                  <span className={cn('grid size-9 place-items-center rounded-lg bg-surface', t.ink)}><Icon className="size-5" aria-hidden /></span>
                  <span className="text-sm font-semibold leading-tight text-ink">{item.label}</span>
                </Link>
                {editing && (
                  <span className="absolute right-1 top-1 flex gap-0.5 rounded-lg bg-surface/90 p-0.5 shadow-sm">
                    <button disabled={i === 0} onClick={() => movePin(repo, item.path, -1)} className="rounded p-1 text-muted hover:text-ink disabled:opacity-30" aria-label={`Move ${item.label} earlier`}><ArrowUp className="size-3.5" /></button>
                    <button disabled={i === items.length - 1} onClick={() => movePin(repo, item.path, 1)} className="rounded p-1 text-muted hover:text-ink disabled:opacity-30" aria-label={`Move ${item.label} later`}><ArrowDown className="size-3.5" /></button>
                    <button onClick={() => setPinned(repo, item.path, false)} className="rounded p-1 text-muted hover:text-danger" aria-label={`Unpin ${item.label}`}><X className="size-3.5" /></button>
                  </span>
                )}
              </li>
            )
          })}
          <li>
            <button onClick={openPageSearch} className="flex h-full min-h-[5.5rem] w-full flex-col items-start gap-2 rounded-xl border-2 border-dashed border-line p-3 text-left text-muted hover:border-primary/50 hover:text-ink">
              <span className="grid size-9 place-items-center rounded-lg bg-surface-2"><Plus className="size-5" aria-hidden /></span>
              <span className="text-sm font-semibold leading-tight">Find or pin a page</span>
            </button>
          </li>
        </ul>
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">Everything else</p>
          <ul className="grid grid-cols-2 gap-2 lg:grid-cols-4">
            {NAV_GROUPS.map((g) => {
              const t = pageTint(g.items[0].path)
              return (
                <li key={g.id}>
                  <Link to={g.items[0].path} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2 hover:bg-surface-2">
                    <span className={cn('grid size-8 shrink-0 place-items-center rounded-lg text-lg', t.soft)} aria-hidden>{g.emoji}</span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-ink">{g.label}</span>
                      <span className="block truncate text-[11px] text-muted">{g.items.length} pages · {g.blurb}</span>
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </CardBody>
    </Card>
  )
}
