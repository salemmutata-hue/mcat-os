import { ArrowRight } from 'lucide-react'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import type { Fact } from '../facts'
import type { Tally } from '../recall'
import { Content } from './Drawings'
import { THEMES, type Theme } from './themes'

/** Themes with drawn molecules, which need a word on how to read them. */
const MOLECULES = new Set(THEMES.filter((t) => t.modes.some((m) => m.facts.some((f) => f.front.startsWith('~')))).map((t) => t.id))

type TallyFn = (facts: Fact[]) => Tally

function Progress({ t, bar }: { t: Tally; bar: string }) {
  return (
    <span className="block">
      <span className="block text-xs text-muted">{t.seen ? `${t.known} of ${t.total} known` : `Not played yet · ${t.total} cards`}</span>
      <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-surface-2" aria-hidden>
        <span className={cn('block h-full rounded-full', bar)} style={{ width: `${(t.known / t.total) * 100}%` }} />
      </span>
    </span>
  )
}

/** The themes on the Quick Recall page. */
export function ThemeCards({ tally, onOpen }: { tally: TallyFn; onOpen: (id: string) => void }) {
  return (
    <section aria-label="Themed quizzes">
      <h2 className="mb-2 text-lg font-bold text-ink">🎨 Themed quizzes</h2>
      {[{ title: 'Sciences', themes: THEMES.filter((t) => !t.psychSoc) }, { title: 'Psych/Soc', themes: THEMES.filter((t) => t.psychSoc) }].map((group) => (
        <div key={group.title} className="mb-4">
          <h3 className="mb-2 text-sm font-semibold text-muted">{group.title}</h3>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {group.themes.map((theme) => {
              const T = tint(theme.tint)
              return (
                <button key={theme.id} type="button" onClick={() => onOpen(theme.id)} className={cn('flex min-h-32 flex-col gap-1 rounded-2xl border-2 border-line p-3 text-left transition hover:-translate-y-0.5 hover:shadow-md', T.soft)}>
                  <span className="text-2xl" aria-hidden>{theme.emoji}</span>
                  <span className={cn('font-bold', T.text)}>{theme.title}</span>
                  <span className="hidden text-sm text-ink sm:block">{theme.blurb}</span>
                  <span className="mt-auto pt-1"><Progress t={tally(theme.modes.flatMap((m) => m.facts))} bar={T.bg} /></span>
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </section>
  )
}

/** Choose how to practise one theme. A tap starts a round. */
export function ThemeModes({ theme, tally, onPlay }: { theme: Theme; tally: TallyFn; onPlay: (facts: Fact[]) => void }) {
  const T = tint(theme.tint)
  return (
    <section aria-label="Quiz modes" className="space-y-3">
      <h2 className="text-lg font-bold text-ink">How do you want to practice?</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {theme.modes.map((m) => (
          <button key={m.id} type="button" onClick={() => onPlay(m.facts)} className="flex flex-col gap-2 rounded-2xl border-2 border-line bg-surface p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <span className="flex items-start justify-between gap-2">
              <span>
                <span className="block text-base font-bold text-ink">{m.title}</span>
                <span className="block text-sm text-muted">{m.hint}</span>
              </span>
              <ArrowRight className={cn('mt-1 size-5 shrink-0', T.text)} aria-hidden />
            </span>
            <span className={cn('flex min-h-24 items-center justify-center overflow-hidden rounded-xl p-2 text-center font-serif text-lg font-semibold text-ink', T.soft)} aria-hidden>
              <Content text={m.facts[0].front} />
            </span>
            <span className="mt-auto"><Progress t={tally(m.facts)} bar={T.bg} /></span>
          </button>
        ))}
      </div>
      <p className="text-xs text-muted">{MOLECULES.has(theme.id) && 'R, R′ and R″ stand for any carbon group, and every corner without a letter is a carbon. '}A card counts as known when you got it right the last two times. Your answers also count as Recall for their subtopic in your Brain Model. All questions and drawings were made for MCAT OS.</p>
    </section>
  )
}
