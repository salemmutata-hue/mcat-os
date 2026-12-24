import { SkillLink } from './GuidedPage'
import { SKILLS } from './skills'
import { useGuided } from './useGuided'

/** The guided problems that belong to a subtopic, or to one lesson. Shows nothing when there are none. */
export function GuidedLinks({ code, lesson }: { code?: string; lesson?: string }) {
  const list = SKILLS.filter((s) => (lesson ? s.lesson === lesson : s.code === code))
  return list.length ? <Links list={list} /> : null
}

function Links({ list }: { list: typeof SKILLS }) {
  const g = useGuided(true)
  return (
    <section aria-labelledby="guided" className="text-left">
      <h2 id="guided" className="font-serif text-2xl font-semibold text-ink">Work a problem</h2>
      <p className="mb-3 text-sm text-muted">Watch one, fill in the next, then do one on your own.</p>
      <ul className="grid gap-3 sm:grid-cols-2">{list.map((s) => <li key={s.id}><SkillLink skill={s} rec={g.rec} /></li>)}</ul>
    </section>
  )
}
