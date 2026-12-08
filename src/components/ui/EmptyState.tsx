import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

/** Honest placeholder for missing data or not-yet-built features. Never fill with fake numbers. */
export function EmptyState({
  icon,
  title,
  children,
  action,
  compact,
  className,
}: {
  icon?: ReactNode
  title: ReactNode
  children?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center text-center', compact ? 'gap-1.5 py-4' : 'gap-3 py-12', className)}>
      {icon && <div className={cn('rounded-full bg-primary-soft text-primary', compact ? 'p-2' : 'p-3')}>{icon}</div>}
      <p className={cn('font-medium text-ink', compact ? 'text-sm' : 'text-base')}>{title}</p>
      {children && <div className={cn('max-w-md text-muted', compact ? 'text-xs' : 'text-sm')}>{children}</div>}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
