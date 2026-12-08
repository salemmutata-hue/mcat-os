import type { ReactNode } from 'react'
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react'
import { cn } from '@/lib/cn'

type Tone = 'info' | 'success' | 'warning' | 'error'

const tones: Record<Tone, string> = {
  info: 'bg-primary-soft text-ink border-primary/20',
  success: 'bg-primary-soft text-ink border-primary/30',
  warning: 'bg-accent-soft text-ink border-accent/30',
  error: 'bg-danger-soft text-ink border-danger/30',
}

const icons = { info: Info, success: CheckCircle2, warning: AlertTriangle, error: AlertTriangle }

export function Alert({ tone = 'info', title, children, className }: { tone?: Tone; title?: ReactNode; children?: ReactNode; className?: string }) {
  const Icon = icons[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex gap-3 rounded-lg border px-4 py-3 text-sm', tones[tone], className)}>
      <Icon className={cn('mt-0.5 size-4 shrink-0', tone === 'error' ? 'text-danger' : tone === 'warning' ? 'text-accent' : 'text-primary')} aria-hidden />
      <div className="min-w-0">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'text-muted')}>{children}</div>}
      </div>
    </div>
  )
}
