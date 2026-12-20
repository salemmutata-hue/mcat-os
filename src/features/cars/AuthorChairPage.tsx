import { ArrowRight, Armchair } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alert, Button, Card, CardBody, CardHeader, PageHeader, Stat } from '@/components/ui'
import { useData, useRepoQuery } from '@/data/DataProvider'
import { pct } from '@/features/analytics/analysis'
import { LETTERS } from '@/features/practice-sets/generate'
import { cn } from '@/lib/cn'
import { allPassages, chairEntries, loadRounds, type ChairData } from './workshop'
import { PassagePicker, RoundMaker, WorkshopPassageCard } from './WorkshopShared'
import type { WorkshopPassage } from './workshopContent'

/** Author's chair: new scenarios the passage never mentions; you predict how the author would respond. */
export function AuthorChairPage() {
  const { repo } = useData()
  const [rounds, setRounds] = useState(loadRounds)
  const passages = allPassages(rounds).filter((p) => p.chair.length > 0)
  const log = useRepoQuery('training:author_chair', (r) => r.listTraining('author_chair'))
  const done = chairEntries(log.data ?? [])
  const doneIds = new Set(done.map((d) => d.itemId))
  const [pid, setPid] = useState(() => (passages.find((p) => p.chair.some((c) => !doneIds.has(c.id))) ?? passages[0]).id)
  const passage = passages.find((p) => p.id === pid) ?? passages[0]
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const item = passage.chair[Math.min(index, passage.chair.length - 1)]
  const right = done.filter((d) => d.selected === d.answer).length

  function pick(p: WorkshopPassage) {
    setPid(p.id)
    setIndex(0)
    setPicked(null)
  }

  function answer(i: number) {
    if (picked !== null) return
    setPicked(i)
    const data: ChairData = { itemId: item.id, passageId: passage.id, selected: i, answer: item.answer, source: passage.source }
    repo.createTraining({ kind: 'author_chair', question_ref: item.id, data: { ...data, scenario: item.scenario.slice(0, 300) } })
      .then(() => log.reload())
      .catch((e: unknown) => setSaveError(`Not saved to your log: ${e instanceof Error ? e.message : String(e)}`))
  }

  return (
    <>
      <PageHeader title="🪑 Author's chair" description={<>Sit in the author’s chair: a new situation the passage never mentions, and you decide how the author would most likely respond, from what they actually said. This is the CARS “Reasoning beyond the text” skill. · <Link to="/cars" className="text-primary hover:underline">CARS Trainer</Link></>} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat label="Scenarios done" value={done.length || null} emptyHint="None yet" />
        <Stat label="Matched the author" value={done.length ? pct(right / done.length) : null} sub={done.length ? `${right} of ${done.length}` : undefined} emptyHint="No answers yet" />
        <Stat label="Passages" value={passages.length} sub={`${rounds.filter((r) => r.chair.length).length} AI-made`} />
      </div>
      {log.error && <Alert tone="error" className="mb-4">Could not load your Author's chair log: {log.error.message}</Alert>}
      <Card className="mb-4">
        <CardBody className="space-y-3 pt-5">
          <PassagePicker passages={passages} current={passage.id} onPick={(id) => pick(passages.find((p) => p.id === id)!)} count={(p) => `${p.chair.filter((c) => doneIds.has(c.id)).length}/${p.chair.length}`} />
          <RoundMaker onMade={(p) => { setRounds(loadRounds()); pick(p) }} />
        </CardBody>
      </Card>
      <div className="grid items-start gap-4 lg:grid-cols-2 [&>*]:min-w-0">
        <WorkshopPassageCard passage={passage} marks={picked !== null && item.line ? [item.line] : []} />
        <Card>
          <CardHeader title={`Scenario ${index + 1} of ${passage.chair.length}`} icon={<Armchair className="size-4" />} />
          <CardBody className="space-y-4 pt-0">
            <div className="rounded-xl bg-tint-6-soft p-3 text-sm text-ink">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-tint-6">New situation</p>
              {item.scenario}
            </div>
            <p className="text-sm font-medium text-ink">How would the author most likely respond?</p>
            <div className="space-y-2" role="group" aria-label="Choices">
              {item.options.map((o, i) => {
                const isAnswer = picked !== null && i === item.answer
                const wrongPick = picked === i && i !== item.answer
                return (
                  <button key={i} type="button" disabled={picked !== null} onClick={() => answer(i)}
                    className={cn('flex w-full items-start gap-3 rounded-lg border p-3 text-left text-sm text-ink', isAnswer ? 'border-primary bg-primary-soft' : wrongPick ? 'border-danger bg-danger-soft' : 'border-line hover:bg-surface-2', picked !== null && 'cursor-default')}>
                    <span className="font-semibold">{LETTERS[i]}.</span><span className="flex-1">{o}</span>
                    {isAnswer && <span aria-label="Author's likely response">✅</span>}
                    {wrongPick && <span aria-label="Your pick">❌</span>}
                  </button>
                )
              })}
            </div>
            {picked !== null && (
              <div className="space-y-2">
                <p className={cn('rounded-lg px-3 py-2 text-sm', picked === item.answer ? 'bg-tint-5-soft text-ink' : 'bg-tint-4-soft text-ink')}>
                  {picked === item.answer ? '🎯 You read the author right. ' : `🪑 The author would more likely pick ${LETTERS[item.answer]}. `}
                  {item.why}
                </p>
                {item.line && <p className="border-l-4 border-tint-5 pl-3 text-xs italic text-muted">“{item.line}” (marked in the passage)</p>}
              </div>
            )}
            {saveError && <Alert tone="error">{saveError}</Alert>}
            <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-3">
              {picked !== null && index < passage.chair.length - 1 && (
                <Button onClick={() => { setIndex(index + 1); setPicked(null) }}>Next scenario <ArrowRight className="size-4" /></Button>
              )}
              {picked !== null && index === passage.chair.length - 1 && (() => {
                const next = passages.find((p) => p.id !== passage.id && p.chair.some((c) => !doneIds.has(c.id)))
                return next ? <Button onClick={() => pick(next)}>Next passage: {next.title} <ArrowRight className="size-4" /></Button> : <span className="text-sm text-muted">All passages done. Make a new round above.</span>
              })()}
            </div>
          </CardBody>
        </Card>
      </div>
    </>
  )
}
