import { FileQuestion, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Select, Spinner, Stat , useShowMore } from '@/components/ui'
import { CONFIDENCE_LEVELS, EXAM_SECTIONS, isConfident, labelOf, QUESTION_TYPES, SUBJECTS } from '@/data/catalog'
import { useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewMistake, NewQuestionAttempt, QuestionAttempt } from '@/data/types'
import { AttemptForm } from './AttemptForm'
import { MistakeForm } from './MistakeForm'
import { FilePracticeCard } from '@/features/question-bank/FilePracticeCard'
import { QuestionFilesPanel } from '@/features/question-bank/QuestionFilesPanel'
import { attemptSummary } from './stats'

export function QuestionBankPage() {
  const attemptsQ = useRepoQuery('attempts', (r) => r.listAttempts())
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const mistakesQ = useRepoQuery('mistakes', (r) => r.listMistakes())
  const create = useMutation((r, a: NewQuestionAttempt) => r.createAttempt(a))
  const remove = useMutation((r, id: string) => r.deleteAttempt(id))
  const addMistake = useMutation((r, m: NewMistake) => r.createMistake(m))
  const [logging, setLogging] = useState(false)
  const [followUp, setFollowUp] = useState<QuestionAttempt | null>(null)
  const [section, setSection] = useState('')
  const [confirmId, setConfirmId] = useState<string | null>(null)

  const topics = topicsQ.data ?? []
  const all = attemptsQ.data ?? []
  const attempts = section ? all.filter((a) => a.section_id === section) : all
  const list = useShowMore(attempts)
  const s = attemptSummary(attempts)
  const mistakeAttemptIds = new Set((mistakesQ.data ?? []).map((m) => m.attempt_id))

  return (
    <>
      <PageHeader
        title="Question Bank"
        description="Practise the questions from your own files, and log every question you do anywhere, including the ones you got right."
        actions={<Button onClick={() => setLogging(true)}><Plus className="size-4" /> Log a question</Button>}
      />

      {logging && (
        <Card className="mb-6">
          <CardHeader title="Log a question attempt" description="Only the result and confidence are required." />
          <CardBody>
            <AttemptForm
              topics={topics}
              lastSource={all[0]?.source ?? undefined}
              pending={create.pending}
              serverError={create.error}
              onCancel={() => setLogging(false)}
              onSubmit={async (a) => {
                const saved = await create.run(a)
                if (saved && (!saved.is_correct || !isConfident(saved.confidence))) setFollowUp(saved)
                return Boolean(saved)
              }}
            />
          </CardBody>
        </Card>
      )}

      {followUp && (
        <Card className="mb-6 border-accent/40">
          <CardHeader
            title={followUp.is_correct ? 'Correct, but not confident' : 'Add this to your Mistake Notebook?'}
            description={followUp.is_correct ? 'Worth recording why you were unsure, so it gets reviewed.' : 'Name the kind of mistake so patterns show up over time.'}
          />
          <CardBody>
            <MistakeForm
              topics={topics}
              initial={{
                attempt_id: followUp.id,
                topic_id: followUp.topic_id,
                mistake_type: followUp.is_correct ? 'lucky_guess' : 'conceptual',
                description: followUp.what_confused ?? '',
                lesson: followUp.what_learned,
              }}
              pending={addMistake.pending}
              serverError={addMistake.error}
              onCancel={() => setFollowUp(null)}
              onSubmit={async (m) => {
                const ok = Boolean(await addMistake.run(m))
                if (ok) setFollowUp(null)
                return ok
              }}
            />
          </CardBody>
        </Card>
      )}

      <FilePracticeCard />
      <QuestionFilesPanel />

      {(attemptsQ.error || remove.error) && <Alert tone="error" className="mb-4">{attemptsQ.error?.message ?? remove.error}</Alert>}

      <Card className="mb-6">
        <CardBody className="grid grid-cols-2 gap-6 pt-5 md:grid-cols-4">
          <Stat label="Questions logged" value={s.total || null} emptyHint="None yet" />
          <Stat label="Accuracy" value={s.accuracy == null ? null : `${Math.round(s.accuracy * 100)}%`} sub={`${s.correct}/${s.total}`} emptyHint="—" />
          <Stat label="Correct and confident" value={s.solidRate == null ? null : `${Math.round(s.solidRate * 100)}%`} sub={`${s.luckyCorrect} correct without confidence`} emptyHint="—" />
          <Stat label="Avg. time" value={s.avgSeconds == null ? null : `${Math.round(s.avgSeconds)}s`} sub="per timed question" emptyHint="No times logged" />
        </CardBody>
        {s.total > 0 && s.total < 30 && <p className="px-5 pb-4 text-xs text-muted">Based on {s.total} question{s.total === 1 ? '' : 's'}. Percentages become meaningful with more data.</p>}
      </Card>

      <Card>
        <CardHeader
          title="Attempts"
          action={
            <Select aria-label="Filter by section" className="h-8 w-40 py-1" value={section} onChange={(e) => setSection(e.target.value)}>
              <option value="">All sections</option>
              {EXAM_SECTIONS.map((x) => <option key={x.id} value={x.id}>{x.short}</option>)}
            </Select>
          }
        />
        <CardBody className="pt-0">
          {attemptsQ.loading && !attemptsQ.data ? (
            <Spinner label="Loading attempts" />
          ) : attempts.length === 0 ? (
            <EmptyState compact icon={<FileQuestion className="size-5" />} title="No questions logged yet">
              After each practice question, log the result and how confident you were. Questions you answer in practice sets are logged here automatically.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-line">
              {list.shown.map((a) => {
                const topic = topics.find((t) => t.id === a.topic_id)
                return (
                  <li key={a.id} className="group flex items-start gap-3 py-3">
                    <Badge tone={a.is_correct ? 'primary' : 'danger'} className="mt-0.5 shrink-0">{a.is_correct ? 'Correct' : 'Incorrect'}</Badge>
                    <div className="min-w-0 flex-1 text-sm">
                      <p className="text-ink">
                        {[a.source, a.question_ref].filter(Boolean).join(' · ') || 'Question'}
                        {a.selected_answer && <span className="text-muted"> · chose {a.selected_answer}{a.correct_answer && a.correct_answer !== a.selected_answer ? `, answer ${a.correct_answer}` : ''}</span>}
                      </p>
                      <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-muted">
                        <span>{labelOf(CONFIDENCE_LEVELS, a.confidence)}</span>
                        {a.section_id && <span>· {EXAM_SECTIONS.find((x) => x.id === a.section_id)?.short}</span>}
                        {a.subject && <span>· {labelOf(SUBJECTS, a.subject)}</span>}
                        {topic && <span>· <Link to={`/subjects/${topic.id}`} className="text-primary hover:underline">{topic.name}</Link></span>}
                        {a.category_code && <span>· {a.category_code}</span>}
                        {a.question_type && <span>· {labelOf(QUESTION_TYPES, a.question_type)}</span>}
                        {a.time_seconds != null && <span>· {a.time_seconds}s</span>}
                        {a.changed_answer && <span>· changed answer</span>}
                        {a.needs_review && <Badge tone="accent">Needs review</Badge>}
                        {mistakeAttemptIds.has(a.id) && <Badge>In notebook</Badge>}
                      </div>
                      {a.what_learned && <p className="mt-1 text-xs text-ink">Learned: {a.what_learned}</p>}
                    </div>
                    <span className="shrink-0 text-xs text-muted">{new Date(a.attempted_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                    {confirmId === a.id ? (
                      <div className="flex shrink-0 gap-1 text-xs">
                        <button className="rounded px-2 py-1 text-danger hover:bg-danger-soft" onClick={() => { remove.run(a.id); setConfirmId(null) }}>Delete</button>
                        <button className="rounded px-2 py-1 text-muted hover:bg-surface-2" onClick={() => setConfirmId(null)}>Keep</button>
                      </div>
                    ) : (
                      <button className="shrink-0 rounded p-1 text-muted opacity-60 hover:text-danger group-hover:opacity-100" onClick={() => setConfirmId(a.id)} aria-label="Delete attempt"><Trash2 className="size-4" /></button>
                    )}
                  </li>
                )
              })}
              {list.more && <li>{list.more}</li>}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  )
}
