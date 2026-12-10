import { Eye } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { NAV_GROUPS } from '@/components/layout/nav'
import { useData } from '@/data/DataProvider'
import { cn } from '@/lib/cn'
import { FEATURES, setShown, useVisibility } from '@/lib/visibility'

/** Switches for every extra and every sidebar page. */
export function ShowHideCard() {
  const { repo } = useData()
  const { hidden } = useVisibility()
  const pages = NAV_GROUPS.map((g) => ({ ...g, items: g.items.filter((i) => i.path !== '/') }))
  return (
    <Card id="show-hide">
      <CardHeader title="Show or hide" icon={<Eye className="size-4" />} description="Switch off anything you don't use. Hidden pages leave the sidebar; nothing is deleted, and you can switch them back on here. Saved to your account, so every device matches." />
      <CardBody className="space-y-4 pt-0">
        <section>
          <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">Extras</h3>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <Toggle key={f.id} label={f.label} detail={f.detail} on={!hidden.includes(f.id)} onChange={(on) => setShown(repo, f.id, on)} />
            ))}
          </ul>
          <p className="mt-1.5 text-xs text-muted">Dashboard cards have their own switches: use <Link to="/" className="text-primary hover:underline">Customize</Link> on the Dashboard.</p>
        </section>
        {pages.map((g) => (
          <section key={g.label}>
            <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted">{g.label}</h3>
            <ul className="grid gap-1.5 sm:grid-cols-2">
              {g.items.map((i) => (
                <Toggle key={i.path} label={i.label} icon={<i.icon className="size-4 shrink-0 text-muted" />} on={!hidden.includes(i.path)} onChange={(on) => setShown(repo, i.path, on)} />
              ))}
            </ul>
          </section>
        ))}
      </CardBody>
    </Card>
  )
}

function Toggle({ label, detail, icon, on, onChange }: { label: string; detail?: string; icon?: React.ReactNode; on: boolean; onChange(on: boolean): void }) {
  return (
    <li>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        onClick={() => onChange(!on)}
        className={cn('flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-sm transition', on ? 'border-line' : 'border-dashed border-line opacity-70')}
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block font-medium text-ink">{label}</span>
          {detail && <span className="block text-xs text-muted">{detail}</span>}
        </span>
        <span aria-hidden className={cn('relative h-5 w-9 shrink-0 rounded-full transition', on ? 'bg-primary' : 'bg-line')}>
          <span className={cn('absolute top-0.5 size-4 rounded-full bg-surface shadow transition-all', on ? 'left-[1.125rem]' : 'left-0.5')} />
        </span>
      </button>
    </li>
  )
}
