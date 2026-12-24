import { useContext, type ReactNode } from 'react'
import { HubTitle } from './hubTitle'

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  const hub = useContext(HubTitle)
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {/* Under tabs the tab already names the page, so its title is for screen readers only. */}
        {hub === null ? (
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
        ) : (
          title !== hub && <h2 className="sr-only">{title}</h2>
        )}
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 sm:max-w-[60%] sm:shrink-0 sm:justify-end">{actions}</div>}
    </div>
  )
}
