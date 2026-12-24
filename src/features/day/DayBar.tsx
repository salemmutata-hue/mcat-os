import { ArrowRight, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { confetti } from '@/features/fun/confetti'
import { firstTime } from '@/features/fun/fun'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { isOpen, nextOpen, type DayStep } from './day'
import { loadDay, loadStep } from './load'
import { DAY_STEPS, goToStep, skipStep, stopDay, useDayState, type DayStepId } from './store'

/**
 * The routine's guide, above every page but Home (which has the whole routine) while your day is running: the step
 * you are on, and the next one as soon as it is done. It stays in view once
 * the step is done, so the way on is always one tap.
 */
export function DayBar({ id }: { id: DayStepId }) {
  const { repo } = useData()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { skipped } = useDayState()
  const today = todayKey()
  const q = useRepoQuery(`start-my-day:${today}:${id}:${pathname}`, (r) => loadStep(r, id, today))
  // While another step loads, the one before it must not show as this one.
  const step = q.data?.id === id ? q.data : null
  const over = step != null && !isOpen(step, skipped)
  const [all, setAll] = useState<{ id: DayStepId; steps: DayStep[] } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // The other steps are only read when this one is over: that is a lot more data than one step.
  useEffect(() => {
    if (!over) return
    let live = true
    setError(null)
    loadDay(repo, today).then((steps) => live && setAll({ id, steps }), (e: unknown) => live && setError(e instanceof Error ? e.message : String(e)))
    return () => { live = false }
  }, [over, repo, today, id])

  const ready = over && all?.id === id
  const next = ready ? nextOpen(all.steps, skipped) : null
  const finished = ready && !next

  useEffect(() => {
    if (finished && all.steps.every((s) => s.done) && firstTime(`day:${today}`)) confetti()
  }, [finished, all, today])

  function open(s: DayStep) {
    goToStep(s.id)
    navigate(s.to)
  }

  async function skip() {
    setBusy(true)
    setError(null)
    try {
      const steps = await loadDay(repo, today)
      const after = nextOpen(steps, [...skipped, id])
      skipStep(id)
      setAll({ id, steps })
      if (after) open(after)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    } finally {
      setBusy(false)
    }
  }

  const n = DAY_STEPS.indexOf(id) + 1
  const t = tint((step?.tint ?? 5) - 1)
  const problem = error ?? (q.error ? q.error.message : null)
  const main = 'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-semibold text-primary-ink hover:opacity-90'
  return (
    <section aria-label="Start my day" className={cn('print:hidden border-b border-line bg-surface', over && 'sticky top-14 z-10')}>
      <div className={cn('flex items-center gap-2 px-4 py-1.5 sm:gap-3 sm:px-6', t.soft)}>
        <span className="text-xl" aria-hidden>{finished ? '🎉' : (step?.emoji ?? '☀️')}</span>
        <div className="min-w-0 flex-1" role="status">
          {finished ? (
            <p className="text-sm font-semibold text-ink">That’s your routine for today</p>
          ) : (
            <>
              <p className="truncate text-sm font-semibold text-ink">
                {over ? (step.done ? `✓ ${step.label}` : `${step.label} (skipped)`) : step ? <Link to={step.to} className="hover:underline">{step.label}</Link> : 'Your day'}
              </p>
              <p className="truncate text-xs text-muted">Step {n} of {DAY_STEPS.length}{step ? ` · ${step.status}` : ''}</p>
            </>
          )}
        </div>
        {finished ? (
          <Link to="/" onClick={stopDay} className={main}>Finish</Link>
        ) : next ? (
          <button type="button" onClick={() => open(next)} className={main}>Next: {next.label} <ArrowRight className="size-4" aria-hidden /></button>
        ) : (
          !over && <button type="button" onClick={() => void skip()} disabled={busy} className="min-h-10 shrink-0 rounded-full px-3 text-sm font-medium text-muted hover:bg-surface hover:text-ink disabled:opacity-50">Skip</button>
        )}
        <button type="button" onClick={stopDay} aria-label="Hide the guide" title="Hide the guide (Home brings it back)" className="grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink">
          <X className="size-4" />
        </button>
      </div>
      {problem && <p role="alert" className="px-4 py-1.5 text-xs text-danger sm:px-6">Couldn’t check your step: {problem}</p>}
    </section>
  )
}
