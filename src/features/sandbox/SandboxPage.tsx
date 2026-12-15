import { ArrowRight, Eye, FlaskRound, Layers, LogOut, RotateCcw, ShieldCheck, TestTubes } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/auth/AuthProvider'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { setSandboxOn, wipeSandbox } from '@/data/sandbox'
import { cn } from '@/lib/cn'

/** What sandbox mode does with each kind of data (mirrors SandboxRepository). */
const SANDBOX_RULES: { title: string; tone: string; icon: typeof ShieldCheck; what: string; items: string[] }[] = [
  {
    title: 'Kept apart (starts empty)',
    tone: 'bg-tint-5-soft text-tint-5',
    icon: ShieldCheck,
    what: 'Saved only in the sandbox. Your real stats, analytics, coach, streaks and spaced reviews never see it.',
    items: ['Answers, practice sets and timed exams', 'Question Training records (mental math, predict, blind review…)', 'Question Bank attempts and Mistake Notebook', 'Study sessions, planner tasks, focus time', 'Flashcard reviews', 'Score Log, debriefs, goals, check-ins', 'Drill, Lab and AAMC tracker records (your settings are copied in once)'],
  },
  {
    title: 'Edited on a copy',
    tone: 'bg-tint-2-soft text-tint-2',
    icon: Layers,
    what: 'You see your real ones; a change is saved on a sandbox copy and the original is left alone.',
    items: ['Flashcard due dates (after a review)', 'Topics (e.g. marked learned)', 'Notes (new ones stay in the sandbox)', 'Mnemonics'],
  },
  {
    title: 'Read-only',
    tone: 'bg-tint-3-soft text-tint-3',
    icon: Eye,
    what: 'Used as they are so tests run on your real material. Changing them is refused with a message.',
    items: ['Question files and CARS passages', 'Books, pages and highlights', 'Notebooks and handwritten notes', 'Videos, decks, buddy links, notifications'],
  },
]

const TRY: { to: string; label: string; hint: string }[] = [
  { to: '/cars', label: 'CARS Trainer', hint: 'Daily passage and sections from a clean slate' },
  { to: '/exam-simulator', label: 'Exam simulator', hint: 'Sit a full or half-length without it counting' },
  { to: '/practice', label: 'Practice sets', hint: 'Build sets from your question files' },
  { to: '/mixed', label: 'Mixed practice', hint: 'Interleaved sets, tutor or timed' },
  { to: '/questions', label: 'Question Bank', hint: 'Log test attempts' },
  { to: '/flashcards', label: 'Flashcards', hint: 'Review without moving real due dates' },
  { to: '/drills', label: 'Timing drills', hint: 'Pacing tests' },
  { to: '/analytics', label: 'Analytics', hint: 'See the sandbox numbers only' },
]

export function SandboxPage() {
  const { repo, invalidate } = useData()
  const { user } = useAuth()
  const on = Boolean(repo.sandbox)
  const [confirm, setConfirm] = useState(false)
  const [done, setDone] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const counts = useRepoQuery(`sandbox-counts:${on}`, async (r) => {
    if (!r.sandbox) return null
    const [answered, attempts, mistakes, sessions, tasks, reviews, exams] = await Promise.all([
      r.listAnsweredPracticeQuestions(),
      r.listAttempts(),
      r.listMistakes(),
      r.listSessions(),
      r.listTasks(),
      r.listFlashcardReviews(),
      r.listExams(),
    ])
    return { answered: answered.length, attempts: attempts.length, mistakes: mistakes.length, sessions: sessions.length, tasks: tasks.length, reviews: reviews.length, exams: exams.length }
  })

  function toggle(next: boolean) {
    setDone(null)
    setError(null)
    setSandboxOn(next)
  }

  function startOver() {
    setError(null)
    try {
      wipeSandbox(user?.id ?? null)
      setDone('Sandbox cleared. It starts again from a fresh copy of your settings. Your real data was not touched.')
      invalidate()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not clear the sandbox.')
    } finally {
      setConfirm(false)
    }
  }

  const c = counts.data

  return (
    <>
      <PageHeader
        title="Sandbox"
        description="A safe place to try features, test questions, simulate exams and troubleshoot. Nothing you do here touches your real study statistics."
      />

      <div className="space-y-6">
        <Card className={cn(on && 'border-accent/50')}>
          <CardBody className="flex flex-wrap items-center gap-4 py-5">
            <span className={cn('grid size-12 shrink-0 place-items-center rounded-2xl', on ? 'bg-accent-soft text-accent' : 'bg-surface-2 text-muted')}>
              <TestTubes className="size-6" aria-hidden />
            </span>
            <div className="min-w-[12rem] flex-1">
              <p className="text-base font-semibold text-ink">{on ? 'Sandbox mode is on' : 'Sandbox mode is off'}</p>
              <p className="text-sm text-muted">
                {on
                  ? 'Every page now uses the sandbox. Answers, sessions and reviews are saved apart from your real data, in this browser only.'
                  : 'You are using your real data. Turn the sandbox on to test without it counting.'}
              </p>
            </div>
            {on ? (
              <Button variant="secondary" onClick={() => toggle(false)}>
                <LogOut className="size-4" aria-hidden /> Leave sandbox
              </Button>
            ) : (
              <Button onClick={() => toggle(true)}>
                <FlaskRound className="size-4" aria-hidden /> Enter sandbox
              </Button>
            )}
          </CardBody>
        </Card>

        {done && <Alert tone="success">{done}</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        {on && (
          <Card>
            <CardHeader title="In the sandbox so far" icon={<FlaskRound className="size-4" />} description="Counts of test activity saved in the sandbox. Your real totals are unchanged." />
            <CardBody className="space-y-4">
              {counts.error && <Alert tone="error" title="Could not count sandbox activity">{counts.error.message}</Alert>}
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                <Stat label="Questions answered" value={c ? c.answered : null} emptyHint="Counting…" />
                <Stat label="Exams" value={c ? c.exams : null} emptyHint="Counting…" />
                <Stat label="Attempts · mistakes" value={c ? `${c.attempts} · ${c.mistakes}` : null} emptyHint="Counting…" />
                <Stat label="Sessions · tasks · reviews" value={c ? `${c.sessions} · ${c.tasks} · ${c.reviews}` : null} emptyHint="Counting…" />
              </div>
              {confirm ? (
                <div className="flex flex-wrap items-center gap-2 rounded-lg border border-danger/30 bg-danger-soft px-3 py-2 text-sm text-ink">
                  <span className="flex-1">Erase everything done in the sandbox? Your real data is not affected.</span>
                  <Button size="sm" variant="danger" onClick={startOver}>Erase sandbox</Button>
                  <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button>
                </div>
              ) : (
                <Button variant="secondary" size="sm" onClick={() => setConfirm(true)}>
                  <RotateCcw className="size-4" aria-hidden /> Start over
                </Button>
              )}
            </CardBody>
          </Card>
        )}

        {on && (
          <Card>
            <CardHeader title="Try it out" description="Open any page; these are the usual ones to test." />
            <CardBody>
              <ul className="grid gap-2 sm:grid-cols-2">
                {TRY.map((t) => (
                  <li key={t.to}>
                    <Link to={t.to} className="group flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 hover:bg-surface-2">
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink">{t.label}</span>
                        <span className="block text-xs text-muted">{t.hint}</span>
                      </span>
                      <ArrowRight className="size-4 text-muted group-hover:text-ink" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>
        )}

        <div className="grid gap-4 md:grid-cols-3">
          {SANDBOX_RULES.map((r) => (
            <Card key={r.title}>
              <CardBody className="space-y-2 py-4">
                <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', r.tone)}>
                  <r.icon className="size-3.5" aria-hidden /> {r.title}
                </span>
                <p className="text-sm text-muted">{r.what}</p>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink">
                  {r.items.map((i) => <li key={i}>{i}</li>)}
                </ul>
              </CardBody>
            </Card>
          ))}
        </div>

        <p className="text-xs text-muted">
          The sandbox lives in this browser only (it is not synced to your other devices). AI features still work in the sandbox and use your AI provider as usual.
        </p>
      </div>
    </>
  )
}
