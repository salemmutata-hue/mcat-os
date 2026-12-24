import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, GraduationCap, Timer, XCircle } from 'lucide-react'
import { confetti } from '@/features/fun/confetti'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Alert, Badge, Button, Card, CardBody, CardHeader, EmptyState, PageHeader, Spinner, Stat } from '@/components/ui'
import { isConfident, type Confidence } from '@/data/catalog'
import { categoryTitle, sectionOfCategory } from '@/data/curriculum'
import { useData, useMutation, useRepoQuery } from '@/data/DataProvider'
import type { NewMistake, PracticeQuestion, PracticeSet, Resource } from '@/data/types'
import { MistakeForm } from '@/features/practice/MistakeForm'
import { PickWhyForm, PickWhyReview } from '@/features/practice/PickWhy'
import { SocraticTutor } from '@/features/practice/SocraticTutor'
import { emptyPick, formatPickWhy } from '@/features/practice/pickWhy'
import { isCarsSet } from '@/features/cars/cars'
import { cn } from '@/lib/cn'
import { LETTERS, setScore } from './generate'
import { formatClock, loadDraft, newDraft, saveDraft, timeLimitSeconds, type TestDraft } from './testMode'
import { ConfidenceChips, TestView } from './TestView'
import { MathText } from '@/features/notebooks/MathText'
import { PredictBox, PredictMatch } from '@/features/training/PredictFirst'
import { TrapPicker } from '@/features/training/TrapPicker'
import { SeeItPanel } from '@/features/seeit/SeeItPanel'
import { MutatePanel } from '@/features/training/MutatePanel'
import { isPipelineSet } from '@/features/pipeline/pipeline'
import { isMutationSet } from '@/features/training/mutate'
import { OUTCOME_LABEL, outcome, predictFirstOn, setPredictFirst } from '@/features/training/predict'
import { PassageText } from '@/features/experiments/PassageText'
import { EXPERIMENT_PREFIX } from '@/features/experiments/passageBlocks'
import { EvidencePassage, EvidenceReviewCard } from '@/features/cars/EvidenceMode'
import { evidenceModeOn, reviewEvidence, setEvidenceMode, type EvidenceData } from '@/features/cars/evidence'

const SKILL_NAMES: Record<number, string> = {
  1: 'Skill 1 · Knowledge of concepts',
  2: 'Skill 2 · Scientific reasoning',
  3: 'Skill 3 · Research design',
  4: 'Skill 4 · Data and statistics',
}

/** Takes one practice set in tutor mode: answer, see the explanation and the cited pages, move on. */
export function PracticeSetPage() {
  const { setId = '' } = useParams()
  // A fresh page per set, so moving from one set to another (e.g. to new variations) starts clean.
  return <PracticeSetView key={setId} setId={setId} />
}

function PracticeSetView({ setId }: { setId: string }) {
  const location = useLocation()
  const note = (location.state as { note?: string } | null)?.note
  const q = useRepoQuery(`practice-set:${setId}`, async (r) => {
    const [sets, questions, resources] = await Promise.all([r.listPracticeSets(), r.listPracticeQuestions(setId), r.listResources()])
    const set = sets.find((s) => s.id === setId) ?? null
    // Questions from the user's files keep their own label (e.g. "Question Id: 12345").
    const bankIds = questions.map((x) => x.bank_question_id).filter((x): x is string => Boolean(x))
    const refs = new Map<string, string>()
    if (set?.origin === 'files' && bankIds.length) {
      for (const b of await r.getBankQuestions(bankIds)) if (b.question_ref) refs.set(b.id, b.question_ref)
    }
    return { set, questions, resources, refs }
  })
  const [index, setIndex] = useState<number | null>(null)
  const [draft, setDraft] = useState<TestDraft | null>(() => loadDraft(setId))
  const [mode, setMode] = useState<'choose' | 'tutor'>('choose')
  const [predictFirst, setPredictFirstState] = useState(predictFirstOn)
  const [evidenceMode, setEvidenceModeState] = useState(evidenceModeOn)

  if (q.loading && !q.data) return <Spinner />
  if (q.error) return <Alert tone="error">{q.error.message}</Alert>
  const { set, questions, resources, refs } = q.data!
  const fromFiles = set?.origin === 'files'
  const mixed = fromFiles && (q.data?.questions ?? []).some((x) => !x.bank_question_id)
  if (!set) return <EmptyState title="Practice set not found" action={<Link to="/practice" className="text-primary hover:underline">Back to Practice Sets</Link>} />

  const firstOpen = questions.findIndex((x) => x.selected === null)
  const current = index ?? (firstOpen === -1 ? 0 : firstOpen)
  const question = questions[current]
  const score = setScore(questions)
  const done = set.status === 'done'
  // A finished set scores out of every question: omitted ones are not correct.
  const percent = done ? (score.total ? Math.round((score.correct / score.total) * 100) : null) : score.percent
  const header = (
    <PageHeader
      title={set.title}
      description={<>{isMutationSet(set) ? '🧬 AI-generated variations of a question you struggled with: original wording, answers checked by a second AI solve. Not official AAMC or publisher material' : isPipelineSet(set) ? '🏭 AI-written by the Question Pipeline for your weak spots: original wording, each question passed an independent blind re-solve and review. Not official AAMC or publisher material' : mixed ? 'Questions from your files, plus AI-written ones (each question says which)' : fromFiles ? 'Questions from your own question files' : set.title.startsWith(EXPERIMENT_PREFIX) ? 'AI-written from a published paper abstract (source under the passage)' : 'AI-written practice from your books'} · <Link to="/practice" className="text-primary hover:underline">All practice sets</Link>{done && <> · <Link to={`/game-review/${set.id}`} className="text-primary hover:underline">🎬 Game Review</Link></>}</>}
    />
  )

  if (draft) {
    return (
      <>
        {header}
        <TestView set={set} questions={questions} resources={resources} initial={draft} blindReview onDone={() => { setDraft(null); setMode('tutor'); setIndex(0) }} />
      </>
    )
  }

  const fresh = score.answered === 0 && !done
  if (fresh && mode === 'choose') {
    const limit = timeLimitSeconds(questions, isCarsSet(set))
    return (
      <>
        {header}
        <Card>
          <CardHeader title="How do you want to do this set?" description={`${questions.length} questions`} />
          <CardBody className="grid gap-3 pt-0 sm:grid-cols-2">
            <button onClick={() => setMode('tutor')} className="rounded-xl border border-line p-4 text-left hover:border-primary hover:bg-surface-2">
              <GraduationCap className="mb-2 size-5 text-primary" />
              <p className="font-semibold text-ink">Tutor mode</p>
              <p className="mt-1 text-sm text-muted">See the answer and explanation after each question. No clock.</p>
            </button>
            <button
              onClick={() => {
                const d = newDraft(set.id, limit)
                saveDraft(d)
                setDraft(d)
              }}
              className="rounded-xl border border-line p-4 text-left hover:border-primary hover:bg-surface-2"
            >
              <Timer className="mb-2 size-5 text-primary" />
              <p className="font-semibold text-ink">Timed test · {formatClock(limit)}</p>
              <p className="mt-1 text-sm text-muted">Real exam pace (95 minutes per 59 science questions, 90 per 53 CARS). Flag, highlight and cross out; answers at the end.</p>
            </button>
          </CardBody>
        </Card>
      </>
    )
  }

  return (
    <>
      {header}
      {note && <Alert tone="warning" className="mb-4">{note}</Alert>}
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat label="Answered" value={`${score.answered} / ${score.total}`} sub={done && score.answered < score.total ? `${score.total - score.answered} omitted` : undefined} />
        <Stat label="Correct" value={score.answered ? score.correct : null} emptyHint="No answers yet" />
        <Stat label="Raw score" value={percent === null ? null : `${percent}%`} sub={done ? 'Of all questions · raw percent, not a scaled MCAT score' : 'Raw percent only, not a scaled MCAT score'} emptyHint="No answers yet" />
      </div>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        <button type="button" aria-pressed={predictFirst} onClick={() => { setPredictFirst(!predictFirst); setPredictFirstState(!predictFirst) }}
          className={cn('rounded-full border px-3 py-1', predictFirst ? 'border-transparent bg-tint-2-soft font-medium text-tint-2' : 'border-line text-muted hover:bg-surface-2')}>
          🔮 Predict before choices: {predictFirst ? 'on' : 'off'}
        </button>
        {predictFirst && <Link to="/training" className="text-primary hover:underline">See how predicting goes</Link>}
        {isCarsSet(set) && questions.some((x) => x.passage) && (
          <button type="button" aria-pressed={evidenceMode} onClick={() => { setEvidenceMode(!evidenceMode); setEvidenceModeState(!evidenceMode) }}
            className={cn('rounded-full border px-3 py-1', evidenceMode ? 'border-transparent bg-tint-4-soft font-medium text-tint-4' : 'border-line text-muted hover:bg-surface-2')}>
            📌 Evidence mode: {evidenceMode ? 'on' : 'off'}
          </button>
        )}
      </div>
      <nav aria-label="Questions" className="mb-4 flex flex-wrap gap-1.5">
        {questions.map((x, i) => (
          <button
            key={x.id}
            onClick={() => setIndex(i)}
            aria-current={i === current ? 'step' : undefined}
            aria-label={`Question ${x.position}${x.is_correct === null ? '' : x.is_correct ? ', correct' : ', incorrect'}`}
            className={cn(
              'size-8 rounded-md border text-sm font-medium',
              x.is_correct === true ? 'border-primary/40 bg-primary-soft text-primary' : x.is_correct === false ? 'border-danger/40 bg-danger-soft text-danger' : 'border-line bg-surface text-ink',
              i === current && 'ring-2 ring-primary',
            )}
          >
            {x.position}
          </button>
        ))}
      </nav>
      {question && (
        <QuestionView
          key={question.id}
          set={set}
          question={question}
          resource={resources.find((r) => r.id === question.resource_id) ?? null}
          fileRef={question.bank_question_id ? refs.get(question.bank_question_id) ?? null : null}
          onAnswering={() => setIndex(current)}
          predictFirst={predictFirst}
          evidenceMode={evidenceMode}
          isLast={current === questions.length - 1}
          allAnswered={score.answered === score.total}
          onPrev={current > 0 ? () => setIndex(current - 1) : undefined}
          onNext={current < questions.length - 1 ? () => setIndex(current + 1) : undefined}
        />
      )}
    </>
  )
}

function QuestionView({
  set,
  question,
  resource,
  fileRef,
  onAnswering,
  predictFirst,
  evidenceMode = false,
  isLast,
  allAnswered,
  onPrev,
  onNext,
}: {
  set: PracticeSet
  question: PracticeQuestion
  resource: Resource | null
  /** The question's own label in the user's file, for sets made from files. */
  fileRef: string | null
  /** Called before saving, so the view stays on this question once it is no longer the first unanswered one. */
  onAnswering(): void
  /** Hide the choices until you write your own answer (Predict the Answer). */
  predictFirst: boolean
  /** CARS: mark the passage lines that prove your answer before you can submit. */
  evidenceMode?: boolean
  isLast: boolean
  allAnswered: boolean
  onPrev?: () => void
  onNext?: () => void
}) {
  const { repo } = useData()
  const shownAt = useRef(0)
  useEffect(() => {
    shownAt.current = Date.now()
  }, [])
  const topicsQ = useRepoQuery('topics', (r) => r.listTopics())
  const [choice, setChoice] = useState<number | null>(question.selected)
  const [confidence, setConfidence] = useState<Confidence | ''>(question.confidence ?? '')
  const [pick, setPick] = useState(emptyPick)
  const [mistakeOpen, setMistakeOpen] = useState(false)
  // A fresh miss hides the answer while the Socratic tutor helps you find the mistake.
  const [gate, setGate] = useState(false)
  const [mistakeSaved, setMistakeSaved] = useState(false)
  const [prediction, setPrediction] = useState('')
  const [revealedAt, setRevealedAt] = useState<number | null>(null)
  const [matched, setMatched] = useState<number | null | undefined>(undefined)
  const [predictError, setPredictError] = useState<string | null>(null)
  const [openError, setOpenError] = useState<string | null>(null)
  const answered = question.selected !== null
  const predicting = predictFirst && !answered && revealedAt === null
  const predicted = predictFirst && revealedAt !== null
  const gated = gate && question.is_correct === false
  const fromFiles = Boolean(question.bank_question_id)
  const code = question.category_codes[0] ?? null
  const carsPassage = isCarsSet(set) && Boolean(question.passage)
  const [evidence, setEvidence] = useState<string[]>([])
  const [evidenceError, setEvidenceError] = useState<string | null>(null)
  // Evidence marked on an earlier visit, so the comparison shows again in review.
  const savedQ = useRepoQuery(`training:evidence:${carsPassage && answered ? 'on' : 'off'}`, (r) => (carsPassage && answered ? r.listTraining('evidence') : Promise.resolve([])))
  const saved = (savedQ.data ?? []).find((e) => e.question_ref === question.id)?.data as Partial<EvidenceData> | undefined
  const shownEvidence = answered && !evidence.length && Array.isArray(saved?.evidence) ? saved.evidence.filter((x): x is string => typeof x === 'string') : evidence
  const collecting = evidenceMode && carsPassage && !answered
  const showEvidence = carsPassage && (collecting || (answered && shownEvidence.length > 0))
  const needEvidence = collecting && !predicting && evidence.length === 0
  const evReview = answered && !gated && question.selected !== null && shownEvidence.length && question.passage
    ? reviewEvidence({ passage: question.passage, explanation: question.explanation, correct: question.options[question.answer] ?? '', picked: question.options[question.selected] ?? null, evidence: shownEvidence })
    : null

  const submit = useMutation(async (r, selected: number, conf: Confidence, why: string) => {
    const isCorrect = selected === question.answer
    const attempt = await r.createAttempt({
      source: fromFiles ? (resource?.title ?? 'Your question file').slice(0, 120) : 'MCAT OS practice set (AI-written)',
      question_ref: (fromFiles && fileRef ? fileRef : `${set.title} · Q${question.position}`).slice(0, 120),
      section_id: code ? sectionOfCategory(code) : null,
      category_code: code,
      question_type: question.question_type,
      selected_answer: LETTERS[selected],
      correct_answer: LETTERS[question.answer],
      is_correct: isCorrect,
      confidence: conf,
      my_reasoning: why || null,
      time_seconds: Math.min(7200, Math.round((Date.now() - shownAt.current) / 1000)),
    })
    return r.answerPracticeQuestion(question.id, {
      selected,
      confidence: conf,
      is_correct: isCorrect,
      time_seconds: attempt.time_seconds,
      attempt_id: attempt.id,
      answered_at: new Date().toISOString(),
    })
  })
  const finish = useMutation((r) => r.updatePracticeSet(set.id, { status: 'done', completed_at: new Date().toISOString() }))
  const addMistake = useMutation((r, m: NewMistake) => r.createMistake(m))

  useEffect(() => {
    if (allAnswered && set.status !== 'done' && !finish.pending) void finish.run().then(() => confetti())
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allAnswered, set.status])

  async function openSource() {
    if (!resource) return
    setOpenError(null)
    const tab = window.open('', '_blank')
    try {
      let url = await repo.openResourceUrl(resource)
      // Browser PDF viewers jump to a page with #page=N (works for uploaded PDFs).
      if (resource.source === 'upload' && question.cited_pages[0]) url += `#page=${question.cited_pages[0]}`
      if (tab) {
        tab.opener = null
        tab.location.href = url
      } else window.location.href = url
    } catch (e) {
      tab?.close()
      setOpenError(e instanceof Error ? e.message : 'Could not open the book.')
    }
  }

  const pages = question.cited_pages.length ? `p. ${question.cited_pages.join(', ')}` : ''

  return (
    <div className={cn('grid gap-4', question.passage && 'lg:grid-cols-2')}>
      {question.passage && showEvidence && (
        <EvidencePassage passage={question.passage} title={question.passage_title} evidence={shownEvidence} onChange={collecting ? setEvidence : undefined} review={evReview} />
      )}
      {question.passage && !showEvidence && (
        <Card className="lg:max-h-[75vh] lg:overflow-y-auto">
          <CardBody className="pt-5">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">Passage</p>
            {question.passage_title && <h2 className="mb-2 font-semibold text-ink">{question.passage_title}</h2>}
            <div className="space-y-3 text-sm leading-relaxed text-ink"><PassageText text={question.passage} /></div>
          </CardBody>
        </Card>
      )}
      <Card>
        <CardBody className="space-y-4 pt-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-ink">Question {question.position}</span>
            <Badge>{question.question_type === 'passage' ? 'Passage-based' : 'Discrete'}</Badge>
            {isMutationSet(set) && <Badge tone="primary">🧬 AI-generated variation</Badge>}
            {isPipelineSet(set) && <Badge tone="primary">🏭 AI-written · checked</Badge>}
            {question.skill && <Badge>{SKILL_NAMES[question.skill]}</Badge>}
          </div>
          <p className="whitespace-pre-wrap text-ink"><MathText text={question.stem} /></p>
          {predicting && <PredictBox value={prediction} onChange={setPrediction} onReveal={() => setRevealedAt(Date.now())} />}
          {predicted && <PredictMatch prediction={prediction} options={question.options.length} matched={matched} onMatch={setMatched} locked={answered} />}
          {!predicting && <fieldset className="space-y-2" disabled={answered}>
            <legend className="sr-only">Answer choices</legend>
            {question.options.map((opt, i) => {
              const isAnswer = answered && !gated && i === question.answer
              const isWrongPick = answered && i === question.selected && i !== question.answer
              return (
                <label
                  key={i}
                  className={cn(
                    'flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm',
                    isAnswer ? 'border-primary bg-primary-soft' : isWrongPick ? 'border-danger bg-danger-soft' : choice === i ? 'border-primary' : 'border-line hover:bg-surface-2',
                    answered && 'cursor-default',
                  )}
                >
                  <input type="radio" name={`q-${question.id}`} className="mt-0.5 accent-forest-700" checked={choice === i} onChange={() => setChoice(i)} />
                  <span className="font-semibold text-ink">{LETTERS[i]}.</span>
                  <span className="flex-1 text-ink"><MathText text={opt} /></span>
                  {isAnswer && <CheckCircle2 className="size-4 shrink-0 text-primary" aria-label="Correct answer" />}
                  {isWrongPick && <XCircle className="size-4 shrink-0 text-danger" aria-label="Your answer" />}
                </label>
              )
            })}
          </fieldset>}

          {predicting ? null : !answered && <PickWhyForm value={pick} onChange={setPick} options={question.options.length} cars={isCarsSet(set) && Boolean(question.passage)} />}
          {predicting ? null : !answered ? (
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-52 flex-1">
                <p className="mb-1.5 text-sm font-medium text-ink">How sure are you?</p>
                <ConfidenceChips label="How sure are you?" value={confidence || undefined} onChange={setConfidence} />
              </div>
              <Button onClick={() => {
                  if (choice === null || !confidence || needEvidence) return
                  onAnswering()
                  void submit.run(choice, confidence, formatPickWhy(pick)).then((r) => {
                    if (r && r.is_correct === false) setGate(true)
                    if (r && evidence.length && question.passage) {
                      const rv = reviewEvidence({ passage: question.passage, explanation: question.explanation, correct: question.options[question.answer] ?? '', picked: question.options[choice] ?? null, evidence })
                      const data: EvidenceData = { evidence, selected: choice, answer: question.answer, verdict: rv.verdict, code }
                      repo.createTraining({ kind: 'evidence', attempt_id: r.attempt_id, question_ref: question.id, data: { ...data } })
                        .catch((e: unknown) => setEvidenceError(`Your answer is saved, but your evidence was not: ${e instanceof Error ? e.message : String(e)}`))
                    }
                    if (r && predicted) {
                      const t = Date.now()
                      repo.createTraining({
                        kind: 'predict',
                        attempt_id: r.attempt_id,
                        question_ref: question.id,
                        data: { prediction: prediction.trim().slice(0, 1000), matched: prediction.trim() ? (matched ?? null) : null, selected: choice, answer: question.answer, predictSeconds: Math.round((revealedAt! - shownAt.current) / 1000), totalSeconds: Math.round((t - shownAt.current) / 1000), code },
                      }).catch((e: unknown) => setPredictError(`Your answer is saved, but the prediction was not: ${e instanceof Error ? e.message : String(e)}`))
                    }
                  })
                }} disabled={choice === null || !confidence || needEvidence} loading={submit.pending}>
                Submit answer
              </Button>
              {choice !== null && !confidence && !needEvidence && <p className="w-full text-xs text-muted">Tap how sure you are to submit.</p>}
              {needEvidence && <p className="w-full text-xs text-muted">📌 Mark at least one line of evidence in the passage to submit.</p>}
            </div>
          ) : gated ? (
            <SocraticTutor question={question} why={formatPickWhy(pick)} attemptId={question.attempt_id} onReveal={() => setGate(false)} />
          ) : (
            <div className="space-y-3">
              <Alert tone={question.is_correct ? 'success' : 'error'} title={question.is_correct ? 'Correct' : `Incorrect: the answer is ${LETTERS[question.answer]}`}>
                <p className="whitespace-pre-wrap"><MathText text={question.explanation} /></p>
              </Alert>
              {predicted && prediction.trim() && question.selected !== null && (() => {
                const o = OUTCOME_LABEL[outcome({ matched: matched ?? null, selected: question.selected, answer: question.answer })]
                return <p className={cn('rounded-lg px-3 py-1.5 text-sm', o.tint)}>{o.emoji} <strong>{o.label}.</strong> {o.meaning}</p>
              })()}
              {evReview && <EvidenceReviewCard review={evReview} correct={question.is_correct === true} />}
              <PickWhyReview attemptId={question.attempt_id} selected={question.selected} answer={question.answer} />
              {question.is_correct === false && question.selected !== null && <TrapPicker questionId={question.id} attemptId={question.attempt_id} choice={question.selected} answer={question.answer} code={code} />}
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted">
                <BookOpen className="size-4" />
                <span>
                  {!fromFiles && !question.resource_id && question.cited_pages.length === 0 ? 'Original passage written by AI (no book source)' : <>
                  {fromFiles ? 'From your file ' : 'Based on '}
                  {resource ? <span className="text-ink">{resource.title}</span> : fromFiles ? 'that is no longer in your library' : 'a book no longer in your library'}
                  {fileRef && ` · ${fileRef}`}
                  {pages && `, ${pages}`}
                  </>}
                </span>
                {resource && <Button size="sm" variant="secondary" onClick={openSource}>{fromFiles ? 'Open file' : 'Open book'}</Button>}
              </div>
              {openError && <Alert tone="error">{openError}</Alert>}
              <div className="flex flex-wrap gap-1.5">
                {question.category_codes.map((c) => (
                  <Badge key={c} tone="primary">{c} · {categoryTitle(c)}</Badge>
                ))}
              </div>
              {(!question.is_correct || (question.confidence && !isConfident(question.confidence))) && <SeeItPanel codes={question.category_codes} />}
              {(!question.is_correct || (question.confidence && !isConfident(question.confidence))) && !mistakeSaved && !mistakeOpen && (
                <Button size="sm" variant="secondary" onClick={() => setMistakeOpen(true)}>Add to Mistake Notebook</Button>
              )}
              {mistakeSaved && <p className="text-sm text-primary">Added to your Mistake Notebook.</p>}
              {(!question.is_correct || (question.confidence && !isConfident(question.confidence))) && <MutatePanel question={question} />}
              {mistakeOpen && (
                <MistakeForm
                  topics={topicsQ.data ?? []}
                  initial={{ attempt_id: question.attempt_id, mistake_type: question.is_correct ? 'lucky_guess' : 'conceptual', description: '' }}
                  pending={addMistake.pending}
                  serverError={addMistake.error}
                  onCancel={() => setMistakeOpen(false)}
                  onSubmit={async (m) => {
                    const ok = Boolean(await addMistake.run(m))
                    if (ok) {
                      setMistakeOpen(false)
                      setMistakeSaved(true)
                    }
                    return ok
                  }}
                />
              )}
            </div>
          )}
          {submit.error && <Alert tone="error">{submit.error}</Alert>}
          {predictError && <Alert tone="error">{predictError}</Alert>}
          {evidenceError && <Alert tone="error">{evidenceError}</Alert>}
          {finish.error && <Alert tone="error">{finish.error}</Alert>}

          <div className="flex justify-between gap-2 border-t border-line pt-3">
            <Button variant="ghost" onClick={onPrev} disabled={!onPrev}><ArrowLeft className="size-4" /> Previous</Button>
            {isLast && allAnswered ? (
              <Link to="/practice" className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-primary hover:bg-surface-2">Back to all sets</Link>
            ) : (
              <Button variant={answered ? 'primary' : 'ghost'} onClick={onNext} disabled={!onNext}>Next <ArrowRight className="size-4" /></Button>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
