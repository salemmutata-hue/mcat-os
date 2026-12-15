import { ArrowLeft, BookOpen, Compass, Sparkles, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Alert, Card, CardBody, EmptyState } from '@/components/ui'
import { TeX } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { CodeLinks } from './CodeLinks'
import { ChallengeMode, PredictMode } from './Modes'
import { labModule } from './modules'
import { moduleRecord } from './progress'
import { tint } from './tints'
import { useLabRecord } from './useLabRecord'

type Tab = 'explore' | 'predict' | 'challenge'
const TABS: { id: Tab; label: string; icon: typeof Compass; color: number; hint: string }[] = [
  { id: 'explore', label: 'Explore', icon: Compass, color: 1, hint: 'Move anything and watch what happens.' },
  { id: 'predict', label: 'Predict', icon: Sparkles, color: 3, hint: 'Commit to a guess, then see the outcome.' },
  { id: 'challenge', label: 'Challenge', icon: Trophy, color: 6, hint: 'Apply it to a fresh problem.' },
]

const pct = ([r, t]: [number, number]) => (t ? `${r}/${t}` : '—')

/** /lab/:moduleId — one simulation with Explore, Predict and Challenge modes. */
export function LabModulePage() {
  const { moduleId } = useParams()
  const mod = labModule(moduleId)
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find((t) => t.id === params.get('mode'))?.id ?? 'explore') as Tab
  const { rec, error, answer } = useLabRecord()
  const [rng] = useState(() => Math.random)

  if (!mod)
    return (
      <EmptyState
        icon={<Compass className="h-6 w-6" />}
        title="That simulation isn't here"
        action={
          <Link to="/lab" className="text-sm font-medium text-primary">
            Back to the lab
          </Link>
        }
      >
        It may have moved. Pick one from the Science Lab.
      </EmptyState>
    )

  const r = moduleRecord(rec, mod.id)
  const T = tint(mod.tint)
  return (
    <div className="space-y-4">
      <Link to="/lab" className="inline-flex items-center gap-1 text-sm text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" /> Science Lab
      </Link>
      <div className={cn('rounded-2xl p-4 sm:p-5', T.soft)}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="flex items-center gap-2 text-xl font-bold text-ink sm:text-2xl">
              <span aria-hidden>{mod.emoji}</span> {mod.title}
            </h1>
            <p className="mt-1 max-w-2xl text-sm text-muted">{mod.blurb}</p>
          </div>
          <div className="flex gap-2 text-center text-xs">
            <div className="rounded-xl bg-surface px-3 py-1.5">
              <div className="text-muted">Predictions</div>
              <div className="text-base font-bold text-ink">{pct(r.predict)}</div>
            </div>
            <div className="rounded-xl bg-surface px-3 py-1.5">
              <div className="text-muted">Challenges</div>
              <div className="text-base font-bold text-ink">{pct(r.challenge)}</div>
            </div>
            <div className="rounded-xl bg-surface px-3 py-1.5">
              <div className="text-muted">Best streak</div>
              <div className="text-base font-bold text-ink">{r.best || '—'}</div>
            </div>
          </div>
        </div>
        <div className="mt-3">
          <CodeLinks codes={mod.codes} skills={mod.skills} />
        </div>
      </div>

      {error && <Alert tone="error">{error}</Alert>}

      <div role="tablist" aria-label="Mode" className="grid grid-cols-3 gap-2">
        {TABS.map((t) => {
          const on = t.id === tab
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setParams(t.id === 'explore' ? {} : { mode: t.id }, { replace: true })}
              className={cn('rounded-xl border-2 px-2 py-2 text-left transition sm:px-3', on ? cn(tint(t.color).bg, 'border-transparent text-white dark:text-bg dark:text-bg shadow') : 'border-line bg-surface text-ink hover:bg-surface-2')}
            >
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <t.icon className="h-4 w-4" aria-hidden /> {t.label}
              </span>
              <span className={cn('hidden text-xs sm:block', on ? 'text-white/85 dark:text-bg/80' : 'text-muted')}>{t.hint}</span>
            </button>
          )
        })}
      </div>

      <Card>
        <CardBody>
          {tab === 'explore' && <mod.Explore />}
          {tab === 'predict' && <PredictMode key={mod.id} mod={mod} rng={rng} onAnswer={(ok) => answer(mod.id, 'predict', ok).then((n) => moduleRecord(n, mod.id))} />}
          {tab === 'challenge' && <ChallengeMode key={mod.id} mod={mod} rng={rng} onAnswer={(ok) => answer(mod.id, 'challenge', ok).then((n) => moduleRecord(n, mod.id))} />}
        </CardBody>
      </Card>

      <Card>
        <CardBody>
          <details>
            <summary className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
              <BookOpen className="h-4 w-4 text-primary" /> Equations, assumptions and sources
            </summary>
            <div className="mt-3 space-y-4 text-sm">
              {mod.equations.length > 0 && (
                <ul className="space-y-2">
                  {mod.equations.map((e) => (
                    <li key={e.label} className="rounded-lg bg-surface-2 px-3 py-2">
                      <div className="text-xs font-medium text-muted">{e.label}</div>
                      <TeX tex={e.tex} display />
                    </li>
                  ))}
                </ul>
              )}
              <div>
                <div className="font-medium text-ink">Assumptions</div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
                  {mod.assumptions.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="font-medium text-ink">Sources</div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-muted">
                  {mod.sources.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-muted">Every number here is computed in the app from these equations. No AI is involved.</p>
            </div>
          </details>
        </CardBody>
      </Card>
    </div>
  )
}
