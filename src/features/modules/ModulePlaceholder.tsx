import { Sparkles } from 'lucide-react'
import { Badge, Card, CardBody, EmptyState, PageHeader } from '@/components/ui'
import type { NavItem } from '@/components/layout/nav'

/** Honest empty state for modules that are not built yet. Shows what is planned, never fake content. */
export function ModulePlaceholder({ item }: { item: NavItem }) {
  const Icon = item.icon
  return (
    <>
      <PageHeader title={item.label} description={item.summary} />
      <Card>
        <CardBody className="pt-5">
          <EmptyState
            icon={<Icon className="size-6" />}
            title="Not built yet"
            action={item.phase ? <Badge tone="accent">Planned for phase {item.phase}</Badge> : undefined}
          >
            This module is part of the long-term plan. Nothing here is simulated; it will appear once it actually works.
          </EmptyState>
          {item.upcoming && item.upcoming.length > 0 && (
            <div className="mx-auto max-w-md border-t border-line pt-5">
              <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                <Sparkles className="size-3.5" /> What it will do
              </p>
              <ul className="space-y-1.5 text-sm text-ink">
                {item.upcoming.map((u) => (
                  <li key={u} className="flex gap-2">
                    <span className="mt-2 size-1.5 shrink-0 rounded-full bg-sage-400" />
                    {u}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
