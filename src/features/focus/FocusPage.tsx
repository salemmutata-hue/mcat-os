import { Bell, Pause, Play, SkipForward, Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, CardHeader, Input, PageHeader, Select } from '@/components/ui'
import { ACTIVITY_TYPES, SUBJECTS, type ActivityType, type SubjectId } from '@/data/catalog'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { StudySession } from '@/data/types'
import { cn } from '@/lib/cn'
import { todayKey, toDateKey } from '@/lib/dates'
import { sessionPoints } from '@/features/fun/fun'
import { blockSession, cleanPlan, clock, FOCUS_NOTE, left, pause, PHASE_LABEL, phaseMs, PRESETS, resume, skipBreak, startFocus, stop, type FocusPlan } from './focus'
import { SOUNDS } from './sound'
import { focusSound, setFocus, useFocus } from './store'

/** /focus — a Pomodoro-style focus timer with background sounds; focus time is logged to the Study Log and earns points. */
export function FocusPage() {
  const f = useFocus()
  const t = f.timer
  const [now, setNow] = useState(() => Date.now())
  const tasksQ = useRepoQuery('focus:tasks', (r) => r.listTasks({ from: todayKey(), to: todayKey() }))
  const sessionsQ = useRepoQuery('focus:sessions', (r) => r.listSessions({ since: new Date(Date.now() - 7 * 86400_000).toISOString() }))
  const log = useMutation((r, s: Parameters<typeof r.createSession>[0]) => r.createSession(s))
  const [soundOn, setSoundOn] = useState(false)
  const [loggedNote, setLoggedNote] = useState<string | null>(null)

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 500)
    return () => window.clearInterval(id)
  }, [])
  const running = t.phase !== 'idle' && t.pausedLeft == null
  const soundPlaying = soundOn && t.phase === 'focus' && running
  const remaining = left(t, now)
  const total = t.phase === 'idle' ? phaseMs(t, 'focus') : phaseMs(t)
  const progress = total ? 1 - remaining / total : 0
  const openTasks = (tasksQ.data ?? []).filter((x) => x.status !== 'done')

  function playSound() {
    focusSound.setVolume(f.volume)
    focusSound.play(f.sound)
    setSoundOn(f.sound !== 'off')
  }

  function start() {
    setFocus((s) => ({ ...s, timer: startFocus(s.timer, Date.now()) }))
    setLoggedNote(null)
    playSound()
  }

  async function stopAndLog() {
    const r = stop(t, Date.now())
    setFocus((s) => ({ ...s, timer: r.state, lastLogged: r.block ? r.block.startedAt : s.lastLogged }))
    focusSound.stop()
    if (r.block) {
      if (await log.run(blockSession(r.block, f))) setLoggedNote(`Logged ${r.block.minutes} min to your Study Log.`)
    } else setLoggedNote('Stopped. Less than a minute ran, so nothing was logged.')
  }

  const setPlan = (p: Partial<FocusPlan>) => setFocus((s) => ({ ...s, timer: { ...s.timer, plan: cleanPlan({ ...s.timer.plan, ...p }) } }))
  const today = todayKey()
  const focusToday = (sessionsQ.data ?? []).filter((s) => s.notes === FOCUS_NOTE && toDateKey(new Date(s.started_at)) === today)
  const minutesToday = focusToday.reduce((n, s) => n + s.actual_minutes, 0)

  return (
    <>
      <PageHeader title="Focus timer" description="Focus blocks with short breaks. Each finished block is logged to your Study Log and earns points (1 per 10 minutes). It keeps running while you use other pages." />
      <div className="grid gap-6 @3xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Card className="self-start">
          <CardBody className="flex flex-col items-center gap-4 pt-6">
            <Ring progress={progress} phase={t.phase}>
              <p className="text-xs font-semibold tracking-wide text-muted uppercase">{PHASE_LABEL[t.phase]}{t.pausedLeft != null ? ' · paused' : ''}</p>
              <p className="font-serif text-5xl font-semibold text-ink tabular-nums" aria-live="off" aria-label="Time left">{clock(remaining)}</p>
              <p className="text-xs text-muted">{t.done} block{t.done === 1 ? '' : 's'} today · long break every {t.plan.every}</p>
            </Ring>
            <div className="flex flex-wrap justify-center gap-1" aria-label={`Round ${(t.done % t.plan.every) + 1} of ${t.plan.every}`}>
              {Array.from({ length: t.plan.every }, (_, i) => (
                <span key={i} className={cn('size-2.5 rounded-full', i < t.done % t.plan.every ? 'bg-primary' : 'bg-line')} />
              ))}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {t.phase === 'idle' && <Button onClick={start}><Play className="size-4" /> Start {t.plan.focus}-min focus</Button>}
              {t.phase !== 'idle' && running && <Button variant="secondary" onClick={() => { setFocus((s) => ({ ...s, timer: pause(s.timer, Date.now()) })); focusSound.stop() }}><Pause className="size-4" /> Pause</Button>}
              {t.pausedLeft != null && <Button onClick={() => { setFocus((s) => ({ ...s, timer: resume(s.timer, Date.now()) })); if (t.phase === 'focus') playSound() }}><Play className="size-4" /> Resume</Button>}
              {t.phase === 'focus' && <Button variant="ghost" onClick={stopAndLog} disabled={log.pending}><Square className="size-4" /> Stop and log</Button>}
              {(t.phase === 'short' || t.phase === 'long') && <Button variant="ghost" onClick={() => setFocus((s) => ({ ...s, timer: skipBreak(s.timer) }))}><SkipForward className="size-4" /> Skip break</Button>}
              {t.phase === 'focus' && running && f.sound !== 'off' && !soundPlaying && <Button variant="ghost" onClick={playSound}><Volume2 className="size-4" /> Turn sound on</Button>}
            </div>
            {(t.phase === 'short' || t.phase === 'long') && <p className="text-center text-sm text-muted">Stand up, drink water, look at something far away. ☕</p>}
            {loggedNote && <Alert tone="success">{loggedNote}</Alert>}
            {log.error && <Alert tone="error" title="Couldn't log that block">{log.error}</Alert>}
          </CardBody>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader title="What you're working on" description="Each logged block is tagged with this." />
            <CardBody className="space-y-3">
              <Select aria-label="Activity" value={f.activity} onChange={(e) => setFocus((s) => ({ ...s, activity: e.target.value as ActivityType }))}>
                {ACTIVITY_TYPES.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </Select>
              <Select aria-label="Subject" value={f.subject ?? ''} onChange={(e) => setFocus((s) => ({ ...s, subject: (e.target.value || null) as SubjectId | null }))}>
                <option value="">Any subject</option>
                {SUBJECTS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </Select>
              <Select aria-label="Planner task" value={f.taskId ?? ''} onChange={(e) => setFocus((s) => ({ ...s, taskId: e.target.value || null }))}>
                <option value="">No planner task</option>
                {openTasks.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}
              </Select>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Timer" />
            <CardBody className="space-y-3">
              <div className="flex flex-wrap gap-1">
                {PRESETS.map((p) => {
                  const on = JSON.stringify(p.plan) === JSON.stringify(t.plan)
                  return (
                    <button key={p.id} disabled={t.phase !== 'idle'} aria-pressed={on} onClick={() => setPlan(p.plan)} className={cn('rounded-full border px-3 py-1 text-xs disabled:opacity-50', on ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:text-ink')}>{p.name}</button>
                  )
                })}
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs text-muted sm:grid-cols-4">
                <NumberField label="Focus (min)" value={t.plan.focus} disabled={t.phase !== 'idle'} onChange={(v) => setPlan({ focus: v })} />
                <NumberField label="Short break" value={t.plan.short} disabled={t.phase !== 'idle'} onChange={(v) => setPlan({ short: v })} />
                <NumberField label="Long break" value={t.plan.long} disabled={t.phase !== 'idle'} onChange={(v) => setPlan({ long: v })} />
                <NumberField label="Long every" value={t.plan.every} disabled={t.phase !== 'idle'} onChange={(v) => setPlan({ every: v })} />
              </div>
              {t.phase !== 'idle' && <p className="text-xs text-muted">Stop the block to change the timer.</p>}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Sound while you focus" description="Made in your browser; nothing to download." />
            <CardBody className="space-y-3">
              <div className="flex flex-wrap gap-1">
                {SOUNDS.map((s) => (
                  <button
                    key={s.id}
                    aria-pressed={f.sound === s.id}
                    onClick={() => {
                      setFocus((x) => ({ ...x, sound: s.id }))
                      if (t.phase === 'focus' && running) {
                        focusSound.setVolume(f.volume)
                        focusSound.play(s.id)
                        setSoundOn(s.id !== 'off')
                      }
                    }}
                    className={cn('rounded-full border px-3 py-1 text-xs', f.sound === s.id ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:text-ink')}
                  >
                    {s.emoji} {s.name}
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-xs text-muted">
                Volume
                <input type="range" min={0} max={1} step={0.05} value={f.volume} className="flex-1" onChange={(e) => { const v = Number(e.target.value); setFocus((x) => ({ ...x, volume: v })); focusSound.setVolume(v) }} />
              </label>
              <p className="text-xs text-muted">A soft chime plays when a block or break ends.{' '}
                {typeof Notification !== 'undefined' && Notification.permission === 'default' && (
                  <button className="text-primary hover:underline" onClick={() => void Notification.requestPermission()}><Bell className="inline size-3" /> Also notify me when this tab is hidden</button>
                )}
              </p>
            </CardBody>
          </Card>

          <FocusWeek now={now} sessions={sessionsQ.data ?? []} minutesToday={minutesToday} blocksToday={focusToday.length} />
        </div>
      </div>
    </>
  )
}

function NumberField({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (v: number) => void }) {
  return (
    <label className="space-y-1">
      <span>{label}</span>
      <Input type="number" inputMode="numeric" min={1} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

function Ring({ progress, phase, children }: { progress: number; phase: string; children: React.ReactNode }) {
  const r = 108
  const c = 2 * Math.PI * r
  return (
    <div className="relative size-64 max-w-full">
      <svg viewBox="0 0 240 240" className="size-full -rotate-90" aria-hidden>
        <circle cx="120" cy="120" r={r} fill="none" strokeWidth="12" className="stroke-line" />
        <circle cx="120" cy="120" r={r} fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(1, progress)))} className={cn('transition-[stroke-dashoffset] duration-500', phase === 'focus' || phase === 'idle' ? 'stroke-primary' : 'stroke-accent')} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-center">{children}</div>
    </div>
  )
}

function FocusWeek({ now, sessions, minutesToday, blocksToday }: { now: number; sessions: StudySession[]; minutesToday: number; blocksToday: number }) {
  const days = Array.from({ length: 7 }, (_, i) => toDateKey(new Date(now - (6 - i) * 86400_000)))
  const focus = sessions.filter((s) => s.notes === FOCUS_NOTE)
  const per = days.map((d) => focus.filter((s) => toDateKey(new Date(s.started_at)) === d).reduce((n, s) => n + s.actual_minutes, 0))
  const max = Math.max(1, ...per)
  return (
    <Card>
      <CardHeader title="Your focus this week" description={blocksToday ? `Today: ${blocksToday} block${blocksToday === 1 ? '' : 's'}, ${minutesToday} min, +${sessionPoints(focus.filter((s) => toDateKey(new Date(s.started_at)) === days[6]))} points` : 'Nothing logged with the focus timer today yet.'} />
      <CardBody>
        <div className="flex h-24 items-end gap-2" role="img" aria-label={`Focus minutes for the last 7 days: ${per.join(', ')}`}>
          {per.map((m, i) => (
            <div key={days[i]} className="flex flex-1 flex-col items-center gap-1">
              <div className="w-full rounded-t bg-primary/80" style={{ height: `${(m / max) * 72}px` }} title={`${m} min`} />
              <span className="text-[10px] text-muted">{new Date(days[i] + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
            </div>
          ))}
        </div>
      </CardBody>
    </Card>
  )
}
