import { Columns2 } from 'lucide-react'
import { cn } from '@/lib/cn'
import { openBeside } from './split'

/** Small button: open this page next to the one you're on. */
export function OpenBeside({ to, label, className }: { to: string; label: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        openBeside(to)
      }}
      aria-label={label}
      title={label}
      className={cn('grid size-7 shrink-0 place-items-center rounded-md text-muted hover:bg-surface-2 hover:text-primary', className)}
    >
      <Columns2 className="size-4" />
    </button>
  )
}
