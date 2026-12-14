import { BookOpenCheck, CalendarClock, CheckCircle2, Flame, Layers, Timer } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Send } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { Alert, Button, Card, CardBody, Input, Spinner, Textarea } from '@/components/ui'
import { readBuddyProgress, sendBuddyMessage, type BuddySendResult } from '@/data/supabaseRepository'
import type { BuddyProgress } from '@/data/types'
import { formatMinutes } from '@/lib/dates'
import { getSupabase } from '@/lib/supabase'

async function defaultSend(token: string, from: string, body: string): Promise<BuddySendResult> {
  const sb = getSupabase()
  if (!sb) throw new Error('This copy of MCAT OS is not connected to its database.')
  return sendBuddyMessage(sb, token, from, body)
}

async function defaultLoad(token: string): Promise<BuddyProgress | null> {
  const sb = getSupabase()
  if (!sb) throw new Error('This copy of MCAT OS is not connected to its database.')
  return readBuddyProgress(sb, token)
}

/** /buddy/:token: a friend's progress numbers, readable without signing in. */
export function BuddyPage({ load = defaultLoad, send = defaultSend }: { load?: (token: string) => Promise<BuddyProgress | null>; send?: (token: string, from: string, body: string) => Promise<BuddySendResult> }) {
  const { token = '' } = useParams()
  const [state, setState] = useState<{ data?: BuddyProgress | null; error?: string }>({})

  useEffect(() => {
    let live = true
    load(token).then(
      (data) => live && setState({ data }),
      (e: unknown) => live && setState({ error: e instanceof Error ? e.message : String(e) }),
    )
    return () => {
      live = false
    }
  }, [token, load])

  const p = state.data
  const who = p?.label || 'Your study buddy'
  const accuracy = p && p.week.answered ? Math.round((p.week.correct / p.week.answered) * 100) : null
  const max = p ? Math.max(1, ...p.daily_minutes.map((d) => d.minutes)) : 1

  return (
    <main className="mx-auto min-h-full max-w-2xl space-y-4 px-4 py-8">
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">MCAT OS · study buddy</p>
      {state.error ? (
        <Alert tone="error">{state.error}</Alert>
      ) : state.data === undefined ? (
        <Spinner label="Loading" />
      ) : !p ? (
        <Alert tone="info" title="Nothing to show">This link is turned off or doesn't exist. Ask your buddy for a new one.</Alert>
      ) : (
        <>
          <h1 className="font-serif text-3xl font-semibold text-ink">{who}'s MCAT week</h1>
          <p className="text-sm text-muted">The last 7 days, from what they logged in MCAT OS, and what's on their plan this week. No notes, books or answers are shared.</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Tile icon={<Flame className="size-5" />} label="Study streak" value={`${p.streak_days} day${p.streak_days === 1 ? '' : 's'}`} tint={1} />
            <Tile icon={<Timer className="size-5" />} label="Study time" value={formatMinutes(p.week.minutes)} tint={2} />
            <Tile icon={<BookOpenCheck className="size-5" />} label="Questions" value={`${p.week.answered}`} sub={accuracy != null ? `${accuracy}% right` : undefined} tint={3} />
            <Tile icon={<Layers className="size-5" />} label="Flashcards reviewed" value={`${p.week.cards}`} tint={4} />
            <Tile icon={<CheckCircle2 className="size-5" />} label="Plan tasks done" value={`${p.week.tasks_done}`} tint={5} />
            {p.days_to_exam != null && <Tile icon={<CalendarClock className="size-5" />} label="Days to the MCAT" value={`${p.days_to_exam}`} tint={6} />}
          </div>
          <Card>
            <CardBody className="pt-4">
              <p className="mb-2 text-sm font-medium text-ink">Minutes studied each day</p>
              <div className="flex h-32 items-end gap-2" role="img" aria-label={`Minutes per day: ${p.daily_minutes.map((d) => d.minutes).join(', ')}`}>
                {p.daily_minutes.map((d) => (
                  <div key={d.day} className="flex flex-1 flex-col items-center gap-1">
                    <span className="text-[10px] text-muted tabular-nums">{d.minutes || ''}</span>
                    <div className="w-full rounded-t bg-primary/80" style={{ height: `${(d.minutes / max) * 88}px` }} />
                    <span className="text-[10px] text-muted">{new Date(d.day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' })}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
          <PlanList plan={p.plan ?? []} today={p.today} />
          {p.messages_on && <NudgeForm who={who} onSend={(from, body) => send(token, from, body)} />}
          <p className="text-xs text-muted">Cheer them on! They can turn this link off at any time.</p>
        </>
      )}
    </main>
  )
}

function Tile({ icon, label, value, sub, tint }: { icon: React.ReactNode; label: string; value: string; sub?: string; tint: number }) {
  return (
    <div className="rounded-xl border border-line p-3" style={{ background: `var(--app-tint-${tint}-soft)` }}>
      <div className="flex items-center gap-2 text-ink">{icon}<span className="text-xs text-muted">{label}</span></div>
      <p className="mt-1 font-serif text-2xl font-semibold text-ink tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  )
}

function PlanList({ plan, today }: { plan: BuddyProgress['plan']; today: string }) {
  const days = [...new Set(plan.map((t) => t.day))]
  const name = (d: string) => (d === today ? 'Today' : new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }))
  return (
    <Card>
      <CardBody className="space-y-3 pt-4">
        <p className="text-sm font-medium text-ink">On the plan this week</p>
        {plan.length === 0 ? (
          <p className="text-sm text-muted">Nothing planned for the next 7 days.</p>
        ) : (
          days.map((d) => (
            <div key={d}>
              <p className="text-xs font-semibold text-muted">{name(d)}</p>
              <ul className="mt-1 space-y-1">
                {plan.filter((t) => t.day === d).map((t, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span aria-hidden className="mt-0.5">{t.done ? '✅' : '⬜'}</span>
                    <span className={t.done ? 'text-muted line-through' : 'text-ink'}>{t.title}</span>
                    {t.done && <span className="sr-only">(done)</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))
        )}
      </CardBody>
    </Card>
  )
}

const QUICK = ['You’ve got this! 💪', 'Time to study 📚', 'Proud of you 🎉', 'Don’t forget your flashcards 🃏', 'Take a break and drink water 💧']

function NudgeForm({ who, onSend }: { who: string; onSend: (from: string, body: string) => Promise<BuddySendResult> }) {
  const [from, setFrom] = useState('')
  const [body, setBody] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  async function go(text: string) {
    setBusy(true)
    setResult(null)
    try {
      const r = await onSend(from, text)
      if (r === 'sent') {
        setResult({ tone: 'success', text: `Sent! ${who} will see it in MCAT OS (and on their phone if notifications are on).` })
        setBody('')
      } else if (r === 'limit') setResult({ tone: 'error', text: 'That’s a lot of nudges already. Try again in a little while.' })
      else if (r === 'invalid') setResult({ tone: 'error', text: 'Write a message of up to 280 characters (and a name of up to 40).' })
      else setResult({ tone: 'error', text: 'Messages are turned off for this link.' })
    } catch (e) {
      setResult({ tone: 'error', text: e instanceof Error ? e.message : String(e) })
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardBody className="space-y-3 pt-4">
        <p className="text-sm font-medium text-ink">Send {who} a nudge</p>
        <div className="flex flex-wrap gap-1">
          {QUICK.map((q) => (
            <button key={q} disabled={busy} onClick={() => void go(q)} className="rounded-full border border-line px-3 py-1 text-xs text-ink hover:border-primary disabled:opacity-50">{q}</button>
          ))}
        </div>
        <Input aria-label="Your name (optional)" placeholder="Your name (optional)" value={from} maxLength={40} onChange={(e) => setFrom(e.target.value)} />
        <Textarea aria-label="Your message" placeholder="Or write your own (up to 280 characters)" value={body} maxLength={280} rows={3} onChange={(e) => setBody(e.target.value)} />
        <Button onClick={() => void go(body)} disabled={busy || !body.trim()}><Send className="size-4" /> Send</Button>
        {result && <Alert tone={result.tone}>{result.text}</Alert>}
      </CardBody>
    </Card>
  )
}
