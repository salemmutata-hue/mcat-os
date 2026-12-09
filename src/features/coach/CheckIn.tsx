import { CalendarPlus, NotebookPen, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Field, MicButton, Textarea } from '@/components/ui'
import { useMutation } from '@/data/DataProvider'
import type { NewReflection, Reflection } from '@/data/types'
import { tint } from '@/features/notebooks/tints'
import { cn } from '@/lib/cn'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { appendSpeech } from '@/lib/dictation'
import { clip } from './briefing'
import { MOODS, moodOf } from './moods'

const QUESTIONS = [
  { key: 'learned', emoji: '💡', label: 'What did I learn today?', placeholder: 'e.g. Glycolysis steps and where ATP is made' },
  { key: 'confused', emoji: '🤔', label: 'What confused me?', placeholder: 'e.g. Why competitive inhibitors don’t change Vmax' },
  { key: 'to_review', emoji: '🔁', label: 'What should I review?', placeholder: 'e.g. Enzyme kinetics graphs' },
  { key: 'focus', emoji: '🎯', label: 'My focus for tomorrow', placeholder: 'e.g. Finish chapter 5 before noon' },
] as const

type Answers = Record<(typeof QUESTIONS)[number]['key'], string>
const answersOf = (r: Reflection | null): Answers => ({ learned: r?.learned ?? '', confused: r?.confused ?? '', to_review: r?.to_review ?? '', focus: r?.focus ?? '' })

/** Today's check-in: how you felt plus four short answers. Saving again replaces today's. */
export function CheckInCard({ today, reflections }: { today: string; reflections: Reflection[] }) {
  const existing = reflections.find((r) => r.day === today) ?? null
  const [mood, setMood] = useState<number | null>(existing?.mood ?? null)
  const [answers, setAnswers] = useState<Answers>(() => answersOf(existing))
  const [savedAt, setSavedAt] = useState<string | null>(existing?.updated_at ?? null)
  const [planned, setPlanned] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  const save = useMutation((r, x: NewReflection) => r.saveReflection(x))
  const tomorrow = toDateKey(addDays(parseDateKey(today), 1))
  const plan = useMutation((r, text: string) => r.createTask({ title: `Review: ${clip(text, 120)}`, task_type: 'other', scheduled_date: tomorrow, estimated_minutes: 30, notes: 'From your daily check-in.' }))

  // A check-in saved elsewhere (another tab, or after loading) fills the form once.
  const loadedId = useRef(existing?.id ?? null)
  useEffect(() => {
    if (existing && loadedId.current !== existing.id) {
      loadedId.current = existing.id
      setMood(existing.mood)
      setAnswers(answersOf(existing))
      setSavedAt(existing.updated_at)
    }
  }, [existing])

  useEffect(() => {
    if (window.location.hash === '#check-in') ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [])

  const dirty = mood !== (existing?.mood ?? null) || QUESTIONS.some((q) => answers[q.key].trim() !== (existing?.[q.key] ?? ''))
  const empty = mood == null && QUESTIONS.every((q) => !answers[q.key].trim())

  async function onSave() {
    const saved = await save.run({ day: today, mood, ...answers })
    if (saved) setSavedAt(saved.updated_at)
  }

  async function onPlan() {
    const text = answers.to_review.trim()
    if (!text) return
    const task = await plan.run(text)
    if (task) setPlanned(text)
  }

  return (
    <div id="check-in" ref={ref} className="scroll-mt-4">
      <Card>
        <CardHeader
          title="Today’s check-in"
          icon={<NotebookPen className="size-4" />}
          description="Two minutes at the end of the day. Tomorrow’s briefing is built from what you write here."
        />
        <CardBody className="space-y-4 pt-0">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-ink">How did today feel?</legend>
            <div className="grid grid-cols-5 gap-2">
              {MOODS.map((m) => {
                const t = tint(m.tint - 1)
                const on = mood === m.value
                return (
                  <button
                    key={m.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setMood(on ? null : m.value)}
                    className={cn('flex flex-col items-center gap-1 rounded-xl border-2 px-1 py-2 text-xs font-medium transition', on ? cn(t.soft, t.border, t.ink) : 'border-line bg-surface text-muted hover:bg-surface-2')}
                  >
                    <span className={cn('text-2xl transition', on ? 'scale-110' : 'opacity-80')} aria-hidden>{m.emoji}</span>
                    {m.label}
                  </button>
                )
              })}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            {QUESTIONS.map((q, i) => (
              <Field key={q.key} label={<span><span aria-hidden>{q.emoji} </span>{q.label}</span>}>
                {(id) => (
                  <div className="flex items-start gap-2">
                    <Textarea
                      id={id}
                      rows={2}
                      maxLength={2000}
                      value={answers[q.key]}
                      placeholder={q.placeholder}
                      className={cn('border-l-4', tint(i).border)}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.key]: e.target.value }))}
                    />
                    <MicButton label={`Say: ${q.label}`} onText={(t) => setAnswers((a) => ({ ...a, [q.key]: appendSpeech(a[q.key], t).slice(0, 2000) }))} />
                  </div>
                )}
              </Field>
            ))}
          </div>

          {save.error && <Alert tone="error" title="Couldn't save your check-in">{save.error}</Alert>}
          {plan.error && <Alert tone="error" title="Couldn't add it to your plan">{plan.error}</Alert>}

          <div className="flex flex-wrap items-center gap-2">
            <Button onClick={onSave} loading={save.pending} disabled={empty || !dirty}>{existing ? 'Save changes' : 'Save check-in'}</Button>
            {answers.to_review.trim() && planned !== answers.to_review.trim() && (
              <Button variant="secondary" onClick={onPlan} loading={plan.pending}>
                <CalendarPlus className="size-4" aria-hidden /> Add review to tomorrow’s plan
              </Button>
            )}
            {planned && planned === answers.to_review.trim() && <span className="text-sm text-muted">Added to tomorrow’s plan (30 min).</span>}
            {savedAt && !dirty && <span className="text-sm text-muted">Saved {new Date(savedAt).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}.</span>}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}

/** Your last 14 days as coloured faces, and earlier check-ins to read back. */
export function CheckInHistory({ today, reflections }: { today: string; reflections: Reflection[] }) {
  const [confirm, setConfirm] = useState<string | null>(null)
  const del = useMutation((r, id: string) => r.deleteReflection(id))
  const byDay = new Map(reflections.map((r) => [r.day, r]))
  const days = Array.from({ length: 14 }, (_, i) => toDateKey(addDays(parseDateKey(today), i - 13)))
  const past = [...reflections].filter((r) => r.day < today).sort((a, b) => b.day.localeCompare(a.day)).slice(0, 10)
  const counted = days.filter((d) => byDay.get(d)?.mood != null).length

  return (
    <Card>
      <CardHeader title="Your last two weeks" description={counted ? `${counted} of 14 days with a mood. Only days you checked in are coloured.` : 'Check in for a few days to see your weeks here.'} />
      <CardBody className="space-y-4 pt-0">
        <ol className="grid grid-cols-7 gap-1.5 sm:grid-cols-14" aria-label="Mood for the last 14 days">
          {days.map((d) => {
            const r = byDay.get(d)
            const m = moodOf(r?.mood ?? null)
            const label = parseDateKey(d).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })
            return (
              <li key={d} title={`${label}: ${m ? m.label : r ? 'checked in' : 'no check-in'}`} className={cn('flex aspect-square flex-col items-center justify-center rounded-lg border text-[10px] text-muted', m ? cn(tint(m.tint - 1).soft, tint(m.tint - 1).border) : r ? 'border-line bg-surface-2' : 'border-dashed border-line')}>
                <span className="text-base leading-none" aria-hidden>{m ? m.emoji : r ? '📝' : ''}</span>
                <span className="sr-only">{label}: {m ? m.label : r ? 'checked in' : 'no check-in'}</span>
                <span aria-hidden>{parseDateKey(d).getDate()}</span>
              </li>
            )
          })}
        </ol>

        {del.error && <Alert tone="error" title="Couldn't delete the check-in">{del.error}</Alert>}
        {past.length > 0 && (
          <ul className="space-y-2">
            {past.map((r) => {
              const m = moodOf(r.mood)
              return (
                <li key={r.id}>
                  <details className="rounded-xl border border-line bg-surface p-3">
                    <summary className="cursor-pointer text-sm font-medium text-ink">
                      <span aria-hidden>{m?.emoji ?? '📝'} </span>
                      {parseDateKey(r.day).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}
                      {m && <span className="font-normal text-muted"> · {m.label}</span>}
                    </summary>
                    <dl className="mt-2 space-y-1.5 text-sm">
                      {QUESTIONS.filter((q) => r[q.key]).map((q) => (
                        <div key={q.key}>
                          <dt className="text-xs text-muted"><span aria-hidden>{q.emoji} </span>{q.label}</dt>
                          <dd className="whitespace-pre-wrap text-ink">{r[q.key]}</dd>
                        </div>
                      ))}
                    </dl>
                    <div className="mt-2 flex justify-end gap-2">
                      {confirm === r.id ? (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => setConfirm(null)}>Keep it</Button>
                          <Button size="sm" variant="danger" loading={del.pending} onClick={() => del.run(r.id)}>Delete this check-in</Button>
                        </>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => setConfirm(r.id)}><Trash2 className="size-3.5" aria-hidden /> Delete</Button>
                      )}
                    </div>
                  </details>
                </li>
              )
            })}
          </ul>
        )}
      </CardBody>
    </Card>
  )
}
