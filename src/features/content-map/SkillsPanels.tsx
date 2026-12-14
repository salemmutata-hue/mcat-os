import { Link } from 'react-router-dom'
import { Card, CardBody, CardHeader } from '@/components/ui'
import { useRepoQuery } from '@/data/DataProvider'
import { CARS_PASSAGE_SPLIT, CARS_SKILL_DETAILS, SCIENCE_SKILLS, type ReasoningSkill } from '@/data/aamcSkills'
import { isCars } from '@/features/analytics/analysis'
import { carsAnswers, carsStats } from '@/features/cars/cars'
import { cn } from '@/lib/cn'

const TINTS = ['bg-tint-1-soft text-tint-1', 'bg-tint-2-soft text-tint-2', 'bg-tint-5-soft text-tint-5', 'bg-tint-4-soft text-tint-4']

function useAnswered() {
  return useRepoQuery('content-map:skills', async (r) => {
    const [answered, sets] = await Promise.all([r.listAnsweredPracticeQuestions(), r.listPracticeSets()])
    return { answered, sets }
  })
}

function Accuracy({ n, correct }: { n: number; correct: number }) {
  if (n === 0) return <span className="text-xs text-muted">No practice yet</span>
  const pct = Math.round((correct / n) * 100)
  return (
    <span className="text-xs text-muted">
      <span className="font-semibold text-ink tabular-nums">{pct}%</span> right · {correct}/{n}
    </span>
  )
}

/** One skill card: the AAMC's description and its "questions will ask you to…" list, folded so the page stays short. */
function SkillCard({ skill, tint, stats }: { skill: ReasoningSkill; tint: string; stats: { n: number; correct: number } | null }) {
  return (
    <Card>
      <CardBody className="space-y-2 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cn('rounded-full px-2 py-0.5 text-xs font-semibold', tint)}>{typeof skill.id === 'number' ? `Skill ${skill.id}` : skill.id}</span>
          <span className="text-xs text-muted">{skill.share} of questions</span>
          <span className="ml-auto">{stats ? <Accuracy {...stats} /> : <span className="text-xs text-muted">Loading…</span>}</span>
        </div>
        <h3 className="font-serif text-base font-semibold text-ink">{skill.title}</h3>
        <p className="text-sm text-muted">{skill.about}</p>
        <details className="group rounded-lg bg-surface-2/60 px-3 py-2">
          <summary className="cursor-pointer text-sm font-medium text-ink">🔎 How to spot it: questions will ask you to…</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">
            {skill.asks.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
      </CardBody>
    </Card>
  )
}

/** The four Scientific Inquiry and Reasoning Skills, with your accuracy on questions tagged with each. */
export function ScienceSkillsPanel() {
  const q = useAnswered()
  const science = q.data ? q.data.answered.filter((a) => !isCars(a) && a.is_correct != null) : null
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted">
        Every science question tests a topic <em>and</em> one of these four skills. Accuracy here comes from practice-set questions tagged with a skill; questions without a tag aren't counted.
      </p>
      {q.error && <p className="text-sm text-danger">{q.error.message}</p>}
      <div className="grid gap-3 lg:grid-cols-2">
        {SCIENCE_SKILLS.map((s, i) => {
          const list = science?.filter((a) => a.skill === s.id) ?? null
          return <SkillCard key={s.id} skill={s} tint={TINTS[i]} stats={list && { n: list.length, correct: list.filter((a) => a.is_correct).length }} />
        })}
      </div>
    </div>
  )
}

/** CARS has no content list: track passages and the three reasoning skills instead. */
export function CarsPanel() {
  const q = useAnswered()
  const stats = q.data ? carsStats(carsAnswers(q.data.answered, q.data.sets)) : null
  return (
    <div className="space-y-3">
      <Card>
        <CardHeader title="📜 CARS passage practice" description={`Passages are ${CARS_PASSAGE_SPLIT.humanities} humanities and ${CARS_PASSAGE_SPLIT.social} social sciences (AAMC outline).`} action={<Link to="/cars" className="text-xs font-medium text-primary hover:underline">CARS Trainer</Link>} />
        <CardBody className="grid grid-cols-3 gap-3 pt-0 text-center">
          {q.error && <p className="col-span-3 text-sm text-danger">{q.error.message}</p>}
          {!stats ? (
            <p className="col-span-3 text-sm text-muted">Loading…</p>
          ) : stats.passages === 0 ? (
            <p className="col-span-3 text-left text-sm text-muted">No practice yet. Do a passage in the CARS Trainer and it shows up here.</p>
          ) : (
            <>
              <div className="rounded-lg bg-tint-4-soft p-2">
                <p className="font-serif text-2xl font-semibold text-ink tabular-nums">{stats.passages}</p>
                <p className="text-xs text-muted">passages</p>
              </div>
              <div className="rounded-lg bg-tint-1-soft p-2">
                <p className="font-serif text-2xl font-semibold text-ink tabular-nums">{Math.round((stats.correct / stats.questions) * 100)}%</p>
                <p className="text-xs text-muted">right ({stats.questions} questions)</p>
              </div>
              <div className="rounded-lg bg-tint-5-soft p-2">
                <p className="font-serif text-2xl font-semibold text-ink tabular-nums">{stats.minutesPerPassage == null ? '—' : stats.minutesPerPassage.toFixed(1)}</p>
                <p className="text-xs text-muted">min per timed passage</p>
              </div>
            </>
          )}
        </CardBody>
      </Card>
      <div className="grid gap-3 lg:grid-cols-3">
        {CARS_SKILL_DETAILS.map((s, i) => {
          const b = stats?.bySkill.find((x) => x.code === s.id)
          return <SkillCard key={s.id} skill={s} tint={TINTS[i]} stats={stats ? { n: b?.n ?? 0, correct: b?.correct ?? 0 } : null} />
        })}
      </div>
    </div>
  )
}
