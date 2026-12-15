import { tint } from '@/features/lab/tints'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'

interface Props {
  a: { name: string; gist?: string; tint: number }
  b: { name: string; gist?: string; tint: number }
  rows: { aspect: string; a: string; b: string }[]
}

/** Side-by-side comparison. On a phone each row stacks its two coloured halves. */
export function CompareTable({ a, b, rows }: Props) {
  const A = tint(a.tint)
  const B = tint(b.tint)
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {[a, b].map((s, k) => (
          <div key={k} className={cn('rounded-xl p-3 text-white dark:text-bg dark:text-bg', (k ? B : A).bg)}>
            <div className="text-base font-bold">{s.name}</div>
            {s.gist && <div className="mt-0.5 text-sm text-white/90 dark:text-bg/85">{s.gist}</div>}
          </div>
        ))}
      </div>
      {rows.map((r) => (
        <div key={r.aspect + r.a} className="rounded-xl border border-line p-2">
          {r.aspect && <div className="mb-1 px-1 text-xs font-semibold tracking-wide text-muted uppercase">{r.aspect}</div>}
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className={cn('rounded-lg px-2.5 py-2 text-ink', A.soft)}>
              <MathText text={r.a || '—'} />
            </div>
            <div className={cn('rounded-lg px-2.5 py-2 text-ink', B.soft)}>
              <MathText text={r.b || '—'} />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
