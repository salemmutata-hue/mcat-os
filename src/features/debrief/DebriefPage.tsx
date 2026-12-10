import { ArrowLeft, Trash2 } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, Field, Input, PageHeader, Select, Spinner, Textarea } from '@/components/ui'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { DebriefItem, DebriefKind, NewDebriefItem, PickReason } from '@/data/types'
import { cn } from '@/lib/cn'
import { todayKey } from '@/lib/dates'
import { COLOR_CLASS, type ColorId } from '@/lib/personalize'
import { KINDS, kindOf, PICKS, pickOf, SECTIONS, sectionShort, STATUS_LABEL, statusOf } from './debrief'

const fmtDay = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

/** Two-day debrief of one logged full-length: sort every miss, then fix each one. */
export function DebriefPage() {
  const { logId = '' } = useParams()
  const q = useRepoQuery(`debrief:${logId}`, async (r) => {
    const [logs, items] = await Promise.all([r.listScoreLogs(), r.listDebriefItems(logId)])
    return { log: logs.find((l) => l.id === logId) ?? null, items }
  })
  const [day, setDay] = useState<1 | 2>(1)

  if (q.loading && !q.data) return <Spinner label="Loading the debrief" />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const { log, items } = q.data!
  if (!log) return <EmptyState title="That full-length isn't in your Score Log" action={<Link to="/scores" className="text-primary underline">Back to the Score Log</Link>}>It may have been deleted.</EmptyState>
  const status = statusOf(items)
  const fixed = items.filter((i) => i.fixed).length

  return (
    <>
      <Link to="/scores" className="mb-2 inline-flex items-center gap-1 text-sm text-muted hover:text-ink"><ArrowLeft className="size-4" /> Score Log</Link>
      <PageHeader
        title={`🔎 Debrief: ${log.exam_name}`}
        description={`Taken ${fmtDay(log.taken_on)} · ${log.total}. Day 1: sort every miss and say why you picked your answer. Day 2: fix each one. Only what you type in counts.`}
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {([1, 2] as const).map((d) => (
          <button
            key={d} type="button" onClick={() => setDay(d)} aria-pressed={day === d}
            className={cn('rounded-full border-2 px-4 py-1.5 text-sm font-semibold', day === d ? 'border-primary bg-primary-soft text-primary' : 'border-line text-muted hover:text-ink')}
          >
            {d === 1 ? `Day 1 · Sort (${items.length})` : `Day 2 · Fix (${fixed}/${items.length})`}
          </button>
        ))}
        <Badge tone={status === 'done' ? 'primary' : 'neutral'}>{STATUS_LABEL[status]}</Badge>
      </div>

      {day === 1 ? <SortDay logId={log.id} items={items} onDone={() => setDay(2)} /> : <FixDay items={items} />}
    </>
  )
}

function Chip({ active, color, onClick, children, label }: { active: boolean; color: ColorId; onClick: () => void; children: React.ReactNode; label?: string }) {
  return (
    <button
      type="button" onClick={onClick} aria-pressed={active} aria-label={label}
      className={cn('rounded-lg border-2 px-3 py-2 text-left text-sm transition', active ? cn('border-current', COLOR_CLASS[color].chip) : 'border-line text-ink hover:bg-surface-2')}
    >
      {children}
    </button>
  )
}

function SortDay({ logId, items, onDone }: { logId: string; items: DebriefItem[]; onDone: () => void }) {
  const empty = { section: 'cp' as NewDebriefItem['section'], question_ref: '', topic: '', kind: null as DebriefKind | null, pick_reason: null as PickReason | null, why: '' }
  const [d, setD] = useState(empty)
  const add = useMutation((r, x: NewDebriefItem) => r.createDebriefItem(x))
  const remove = useMutation((r, id: string) => r.deleteDebriefItem(id))
  const [formError, setFormError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!d.kind) return setFormError('Pick what kind of miss it was.')
    setFormError(null)
    const saved = await add.run({ score_log_id: logId, section: d.section, kind: d.kind, question_ref: d.question_ref, topic: d.topic, pick_reason: d.pick_reason, why: d.why })
    if (saved) setD({ ...empty, section: d.section })
  }

  return (
    <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <Card>
        <CardHeader title="➕ Sort a miss" description="Add each question you got wrong (and any you guessed right). Go section by section in your AAMC score report." />
        <CardBody className="pt-0">
          <form onSubmit={(e) => void submit(e)} className="space-y-4">
            <div className="grid gap-3 @lg:grid-cols-3">
              <Field label="Section">
                {(id) => (
                  <Select id={id} value={d.section} onChange={(e) => setD({ ...d, section: e.target.value as NewDebriefItem['section'] })}>
                    {SECTIONS.map((s) => <option key={s.id} value={s.id}>{s.short}</option>)}
                  </Select>
                )}
              </Field>
              <Field label="Question #">{(id) => <Input id={id} value={d.question_ref} maxLength={40} placeholder="e.g. 23" onChange={(e) => setD({ ...d, question_ref: e.target.value })} />}</Field>
              <Field label="Topic">{(id) => <Input id={id} value={d.topic} maxLength={200} placeholder="e.g. Enzyme kinetics" onChange={(e) => setD({ ...d, topic: e.target.value })} />}</Field>
            </div>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-ink">What kind of miss?</legend>
              <div className="grid gap-2 @lg:grid-cols-2">
                {KINDS.map((k) => (
                  <Chip key={k.id} active={d.kind === k.id} color={k.tint as ColorId} onClick={() => setD({ ...d, kind: k.id })} label={k.label}>
                    <span className="block font-semibold">{k.emoji} {k.label}</span>
                    <span className="block text-xs opacity-80">{k.hint}</span>
                  </Chip>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="text-sm font-medium text-ink">Why did you pick your answer? <span className="font-normal text-muted">(optional)</span></legend>
              <div className="flex flex-wrap gap-2">
                {PICKS.map((p) => (
                  <Chip key={p.id} active={d.pick_reason === p.id} color="accent" onClick={() => setD({ ...d, pick_reason: d.pick_reason === p.id ? null : p.id })}>
                    {p.emoji} {p.label}
                  </Chip>
                ))}
              </div>
            </fieldset>
            <Field label="In your words" hint="What were you thinking when you chose it?">
              {(id) => <Textarea id={id} value={d.why} maxLength={2000} onChange={(e) => setD({ ...d, why: e.target.value })} />}
            </Field>
            {(formError || add.error) && <Alert tone="error">{formError ?? add.error}</Alert>}
            <Button type="submit" loading={add.pending}>Add this miss</Button>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title={`🗂️ Sorted (${items.length})`} description="Your misses so far, by kind." />
        <CardBody className="space-y-3 pt-0">
          {items.length === 0 ? (
            <p className="text-sm text-muted">Nothing sorted yet. Add your first miss on the left.</p>
          ) : (
            <>
              <KindBars items={items} />
              <ul className="divide-y divide-line rounded-lg border border-line">
                {items.map((i) => (
                  <li key={i.id} className="flex items-start gap-2 p-2.5 text-sm">
                    <span aria-hidden>{kindOf(i.kind).emoji}</span>
                    <span className="min-w-0 flex-1">
                      <span className="font-medium text-ink">{sectionShort(i.section)}{i.question_ref ? ` #${i.question_ref}` : ''}</span>
                      {i.topic && <span className="text-muted"> · {i.topic}</span>}
                      {i.pick_reason && <span className="block text-xs text-muted">{pickOf(i.pick_reason).emoji} {pickOf(i.pick_reason).label}</span>}
                    </span>
                    <Button variant="ghost" size="sm" aria-label="Remove this miss" onClick={() => void remove.run(i.id)}><Trash2 className="size-4" /></Button>
                  </li>
                ))}
              </ul>
              {remove.error && <Alert tone="error">{remove.error}</Alert>}
              <Button variant="secondary" onClick={onDone}>Done sorting: go to day 2</Button>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

function KindBars({ items }: { items: DebriefItem[] }) {
  return (
    <div className="grid grid-cols-2 gap-2 @lg:grid-cols-4">
      {KINDS.map((k) => {
        const n = items.filter((i) => i.kind === k.id).length
        return (
          <div key={k.id} className={cn('rounded-lg p-2 text-center', COLOR_CLASS[k.tint as ColorId].chip)}>
            <p className="text-lg font-bold tabular-nums">{n}</p>
            <p className="text-xs">{k.emoji} {k.label}</p>
          </div>
        )
      })}
    </div>
  )
}

function FixDay({ items }: { items: DebriefItem[] }) {
  if (items.length === 0) return <EmptyState title="Sort your misses first">Day 2 fixes what you sorted on day 1.</EmptyState>
  const open = items.filter((i) => !i.fixed)
  return (
    <div className="space-y-4">
      {open.length === 0 && <Alert tone="success">Every miss is fixed. That's a full debrief. 🎉</Alert>}
      <div className="grid gap-3 @3xl:grid-cols-2">
        {items.map((i) => <FixCard key={i.id} item={i} />)}
      </div>
    </div>
  )
}

function FixCard({ item }: { item: DebriefItem }) {
  const k = kindOf(item.kind)
  const [fix, setFix] = useState(item.fix ?? '')
  const save = useMutation((r, fixed: boolean, text: string) => r.updateDebriefItem(item.id, { fix: text, fixed }))
  const plan = useMutation((r) => r.createTask({
    title: `Review ${item.topic || sectionShort(item.section)} (from a full-length miss)`,
    task_type: 'content_review', scheduled_date: todayKey(), estimated_minutes: 30, notes: 'From your full-length debrief.',
  }))
  const [planned, setPlanned] = useState(false)
  return (
    <Card className={cn(item.fixed && 'opacity-70')}>
      <CardBody className="space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', COLOR_CLASS[k.tint as ColorId].chip)}>{k.emoji} {k.label}</span>
          <span className="text-sm font-medium text-ink">{sectionShort(item.section)}{item.question_ref ? ` #${item.question_ref}` : ''}</span>
          {item.topic && <span className="text-sm text-muted">· {item.topic}</span>}
        </div>
        {item.why && <p className="text-sm text-muted">“{item.why}”</p>}
        <p className="text-sm text-ink">💡 {k.fix}</p>
        {item.pick_reason && <p className="text-xs text-muted">{pickOf(item.pick_reason).emoji} {pickOf(item.pick_reason).tip}</p>}
        <div className="flex flex-wrap gap-2 text-sm">
          {item.kind === 'content' && (
            planned ? <span className="text-primary">Added to today's plan ✓</span> : (
              <Button variant="secondary" size="sm" loading={plan.pending} onClick={async () => { if (await plan.run()) setPlanned(true) }}>Add a review to today</Button>
            )
          )}
          {item.kind === 'timing' && <Link to="/drills" className="text-primary underline">Open Timing Drills</Link>}
          {item.kind === 'reasoning' && <Link to="/exam-review" className="text-primary underline">Redo similar questions</Link>}
          {item.kind === 'content' && <Link to="/flashcards" className="text-primary underline">Make a flashcard</Link>}
        </div>
        <Field label="What I did">
          {(id) => <Textarea id={id} value={fix} maxLength={2000} placeholder="e.g. Made 2 cards on Km vs Vmax; reread Kaplan Biochem 2.3" onChange={(e) => setFix(e.target.value)} />}
        </Field>
        {(save.error || plan.error) && <Alert tone="error">{save.error ?? plan.error}</Alert>}
        <div className="flex flex-wrap gap-2">
          {item.fixed ? (
            <Button variant="secondary" size="sm" loading={save.pending} onClick={() => void save.run(false, fix)}>Reopen</Button>
          ) : (
            <Button size="sm" loading={save.pending} onClick={() => void save.run(true, fix)}>Mark fixed ✓</Button>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
