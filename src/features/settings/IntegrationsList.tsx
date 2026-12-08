import { Badge } from '@/components/ui'

export type IntegrationState = 'connected' | 'available' | 'error' | 'not_configured' | 'planned'

export interface IntegrationInfo {
  name: string
  purpose: string
  state: IntegrationState
  detail?: string
}

const tone = { connected: 'primary', available: 'primary', error: 'danger', not_configured: 'accent', planned: 'neutral' } as const
const label = { connected: 'Connected', available: 'Available', error: 'Error', not_configured: 'Not configured', planned: 'Planned' } as const

/** Shows the real state of each integration. Never shows "Connected" unless it was actually verified. */
export function IntegrationsList({ items }: { items: IntegrationInfo[] }) {
  return (
    <ul className="divide-y divide-line">
      {items.map((i) => (
        <li key={i.name} className="flex items-start justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink">{i.name}</p>
            <p className="text-xs text-muted">{i.purpose}</p>
            {i.detail && <p className="mt-1 text-xs text-muted">{i.detail}</p>}
          </div>
          <Badge tone={tone[i.state]} className="shrink-0">{label[i.state]}</Badge>
        </li>
      ))}
    </ul>
  )
}
