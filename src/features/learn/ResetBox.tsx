import { RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { entryByCode } from '@/features/content-map/contentMap'
import { lessonOf, pointsToUntick, type LearnRecord, type ResetScope } from './progress'
import { isLearnSource } from './source'
import type { SubtopicOutline } from './types'
import type { useLearnRecord } from './useLearnRecord'

const touched = (r: LearnRecord, s: SubtopicOutline) => !!r.skipped[s.code] || s.lessons.some((l) => r.lessons[l.id]) || s.questions.some((q) => r.answers[q.id])

/** "Start over" for one lesson, a subtopic or a whole foundational concept. Shown once there is something to reset. */
export function ResetBox({ learn, subs, what, lessons = false }: { learn: ReturnType<typeof useLearnRecord>; subs: SubtopicOutline[]; what: string; lessons?: boolean }) {
  const { rec } = learn
  const [open, setOpen] = useState(false)
  const [pick, setPick] = useState('all')
  const [untick, setUntick] = useState(true)
  const [forget, setForget] = useState(true)
  const [said, setSaid] = useState<string | null>(null)
  const attempts = useRepoQuery('learn-reset-attempts', (r) => r.listAttempts())
  const mine = subs.filter((s) => touched(rec, s))
  if (!mine.length) return said ? <p role="status" className="mt-3 text-sm font-medium text-ink">{said}</p> : null

  const started = lessons ? subs.flatMap((s) => s.lessons).filter((l) => rec.lessons[l.id]) : []
  const lesson = started.find((l) => l.id === pick)
  const scope: ResetScope = lesson ? { lesson: lesson.id } : { subs: mine }
  const points = mine.reduce((n, s) => n + pointsToUntick(rec, s, scope).length, 0)
  const ids = new Set(mine.flatMap((s) => s.questions.map((q) => q.id)))
  const logged = lesson ? 0 : (attempts.data ?? []).filter((a) => isLearnSource(a.source) && a.question_ref && ids.has(a.question_ref)).length
  const doneCount = lesson ? 0 : mine.flatMap((s) => s.lessons).filter((l) => lessonOf(rec, l.id).done).length
  const answered = lesson ? 0 : mine.flatMap((s) => s.questions).filter((q) => rec.answers[q.id]).length

  function go() {
    void learn.reset(scope, mine.map((sub) => ({ sub, entry: entryByCode(sub.code)! })), { untick, forget })
    setSaid(`${lesson ? lesson.title : what} starts fresh.`)
    setOpen(false)
    setPick('all')
  }

  return (
    <div className="mt-3">
      {said && !open && <p role="status" className="mb-1 text-sm font-medium text-ink">{said}</p>}
      {!open ? (
        <Button variant="ghost" className="min-h-11" onClick={() => { setOpen(true); setSaid(null) }}><RotateCcw className="size-4" /> Start over</Button>
      ) : (
        <div role="group" aria-label="Start over" className="space-y-3 rounded-3xl border border-line bg-surface p-4 text-sm text-ink">
          <p className="font-serif text-lg font-semibold">Start over</p>
          {started.length > 0 && (
            <div className="space-y-1">
              <label className="flex min-h-11 items-center gap-3"><input type="radio" name="reset-what" className="size-5" checked={!lesson} onChange={() => setPick('all')} /> All of {what}, with its questions</label>
              {started.map((l) => <label key={l.id} className="flex min-h-11 items-center gap-3"><input type="radio" name="reset-what" className="size-5" checked={lesson?.id === l.id} onChange={() => setPick(l.id)} /> <span>Only the lesson {l.emoji} {l.title}</span></label>)}
            </div>
          )}
          <p className="text-muted">{lesson ? 'This clears where you were, its check score and its XP. Answers to the level questions stay.' : `This clears your place in every lesson here${doneCount ? `, ${doneCount} finished ${doneCount === 1 ? 'lesson' : 'lessons'}` : ''}${answered ? `, ${answered} answered ${answered === 1 ? 'question' : 'questions'}` : ''}, and the XP and crowns.`}</p>
          {points > 0 && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 shrink-0" checked={untick} onChange={(e) => setUntick(e.target.checked)} /> Also untick {points === 1 ? 'the outline point' : `the ${points} outline points`} on the Content Map</label>}
          {logged > 0 && <label className="flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 shrink-0" checked={forget} onChange={(e) => setForget(e.target.checked)} /> Also delete {logged === 1 ? 'the logged answer' : `the ${logged} logged answers`}, so the Brain Model forgets {logged === 1 ? 'it' : 'them'}</label>}
          <p className="font-medium">This can’t be undone.</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="danger" className="min-h-11" onClick={go}>Reset {lesson ? 'this lesson' : 'everything here'}</Button>
            <Button variant="ghost" className="min-h-11" onClick={() => setOpen(false)}>Keep it</Button>
          </div>
        </div>
      )}
    </div>
  )
}
