import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Alert, PageHeader, Spinner } from '@/components/ui'
import { entryByCode } from '@/features/content-map/contentMap'
import { tint } from '@/features/lab/tints'
import { LookSwitch } from '@/features/learn/LookSwitch'
import { useLearnRecord } from '@/features/learn/useLearnRecord'
import { worldOf } from '@/features/learn/worlds'
import { cn } from '@/lib/cn'
import { canDo, nextSkill, skillOf, stageOf, started, type GuidedRecord } from './progress'
import { SKILLS } from './skills'
import type { Skill } from './types'
import { useGuided } from './useGuided'

const HOW = [
  { emoji: '👀', name: 'Watch', text: 'One problem, step by step, with the reason for each step.' },
  { emoji: '✍️', name: 'Fill in', text: 'A new one with steps missing. You start with the first move.' },
  { emoji: '🧗', name: 'On your own', text: 'Fresh problems. Two in a row with no help, and it’s yours.' },
]

/** How far you are, as three dots and words. */
export function SkillState({ rec, skill }: { rec: GuidedRecord; skill: Skill }) {
  const s = skillOf(rec, skill.id)
  const dots = [!!s.watched, !!s.filled, canDo(s)]
  const words = canDo(s) ? 'You can do it' : !started(s) ? 'New' : { watch: 'Started', fill: 'Next: fill in the steps', solo: 'Next: on your own' }[stageOf(s)]
  return (
    <span className="mt-1.5 flex items-center gap-2 text-xs text-muted">
      <span className="flex gap-1" aria-hidden>{dots.map((d, i) => <span key={i} className={cn('size-2.5 rounded-full', d ? 'bg-tint-5' : 'bg-line')} />)}</span>
      {words}
    </span>
  )
}

export function SkillLink({ skill, rec }: { skill: Skill; rec: GuidedRecord }) {
  return (
    <Link to={`/problems/${skill.id}`} className="flex h-full items-start gap-3 rounded-3xl border-2 border-line bg-surface p-4 transition hover:-translate-y-0.5 hover:shadow-md">
      <span className={cn('flex size-12 shrink-0 items-center justify-center rounded-2xl text-2xl', tint(worldOf(entryByCode(skill.code)!.concept).tint).soft)} aria-hidden>{skill.emoji}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{skill.title}</span>
        <span className="block text-sm text-muted">{skill.spot}</span>
        <SkillState rec={rec} skill={skill} />
      </span>
    </Link>
  )
}

/** /problems — every kind of guided problem, grouped by subtopic. */
export function GuidedPage() {
  const learn = useLearnRecord()
  const looking = !!learn.rec.look
  const g = useGuided(looking)
  if ((!learn.ready && !learn.error) || (!g.ready && !g.error)) return <Spinner label="Opening the problems" />
  const next = nextSkill(g.rec, SKILLS)
  const codes = [...new Set(SKILLS.map((s) => s.code))]
  const able = SKILLS.filter((s) => canDo(skillOf(g.rec, s.id))).length
  return (
    <div className="space-y-6">
      <PageHeader title="Guided Problems" description="Knowing the formula and knowing how to start are different skills. Here you practice the start." />
      <ol className="grid gap-3 sm:grid-cols-3">
        {HOW.map((h, i) => (
          <li key={h.name} className={cn('flex items-center gap-3 rounded-3xl p-4', ['bg-tint-1-soft', 'bg-tint-6-soft', 'bg-tint-5-soft'][i])}>
            <span className="text-3xl" aria-hidden>{h.emoji}</span>
            <span className="min-w-0"><strong className="block text-ink">{i + 1}. {h.name}</strong><span className="text-sm text-muted">{h.text}</span></span>
          </li>
        ))}
      </ol>
      {(g.error ?? learn.error) && <Alert tone="error">{g.error ?? learn.error}</Alert>}
      {looking && <LookSwitch learn={learn} />}
      {next ? (
        <Link to={`/problems/${next.id}`} className="flex items-center gap-4 rounded-3xl bg-primary p-4 text-primary-ink transition hover:opacity-95">
          <span className="text-4xl" aria-hidden>{next.emoji}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold opacity-80">{started(skillOf(g.rec, next.id)) ? 'Go on with' : 'Start here'} · {next.code}</span>
            <span className="block text-lg font-bold">{next.title}</span>
          </span>
          <ArrowRight className="size-6 shrink-0" />
        </Link>
      ) : (
        <p className="rounded-3xl bg-tint-5-soft p-4 font-medium text-ink">🎉 You can do every kind of problem here on your own. Open any of them to stay sharp.</p>
      )}
      <p className="text-sm text-muted">{able} of {SKILLS.length} kinds solved on your own, twice in a row.</p>
      {codes.map((code) => (
        <section key={code} aria-labelledby={`g-${code}`}>
          <h2 id={`g-${code}`} className="mb-3 font-serif text-xl font-semibold text-ink"><Link to={`/learn/${code}`} className="hover:underline">{code} {entryByCode(code)?.name}</Link></h2>
          <ul className="grid gap-3 sm:grid-cols-2">{SKILLS.filter((s) => s.code === code).map((s) => <li key={s.id}><SkillLink skill={s} rec={g.rec} /></li>)}</ul>
        </section>
      ))}
    </div>
  )
}
