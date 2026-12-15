import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Toggle } from '../Controls'
import { tint } from '../tints'
import { pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { DIRECTION_LABEL, ENZYMES, enzymeState, PRESETS, SIGNALS, type Direction, type EnzymeState, type Signal } from './metabolism'

const DIR_STYLE: Record<Direction, { arrow: string; color: number }> = {
  up: { arrow: '▲', color: 2 },
  down: { arrow: '▼', color: 7 },
  mixed: { arrow: '◆', color: 4 },
  baseline: { arrow: '•', color: 12 },
}

function EnzymeTile({ s }: { s: EnzymeState }) {
  const d = DIR_STYLE[s.direction]
  return (
    <div className={cn('rounded-xl border p-3 transition', s.direction === 'baseline' ? 'border-line bg-surface' : cn('border-transparent', tint(d.color).soft))}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm font-semibold text-ink">{s.enzyme.name}</div>
          <div className="text-xs text-muted">{s.enzyme.pathway}</div>
        </div>
        <span className={cn('text-xl font-bold', tint(d.color).text)} aria-label={DIRECTION_LABEL[s.direction]}>
          {d.arrow}
        </span>
      </div>
      {(s.activators.length > 0 || s.inhibitors.length > 0) && (
        <div className="mt-2 space-y-0.5 text-xs">
          {s.activators.length > 0 && <div className="text-ink">➕ {s.activators.join(', ')}</div>}
          {s.inhibitors.length > 0 && <div className="text-ink">➖ {s.inhibitors.join(', ')}</div>}
        </div>
      )}
    </div>
  )
}

function MetabolicExplore() {
  const [on, setOn] = useState<Set<Signal>>(new Set(['insulin']))
  const states = ENZYMES.map((e) => enzymeState(e, on))
  const flip = (s: Signal, v: boolean) => {
    const next = new Set(on)
    if (v) next.add(s)
    else next.delete(s)
    setOn(next)
  }
  return (
    <div className="space-y-4">
      <div>
        <div className="mb-1.5 text-sm font-medium text-ink">Start from a state</div>
        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((p) => (
            <button key={p.id} type="button" onClick={() => setOn(new Set(p.signals))} className="min-h-9 rounded-full border border-line bg-surface-2 px-3 text-sm font-medium text-ink hover:bg-surface">
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <div className="mb-1.5 text-sm font-medium text-ink">Signals (tap to switch on or off)</div>
        <div className="flex flex-wrap gap-1.5">
          {SIGNALS.map((s) => (
            <Toggle key={s.id} label={s.label} on={on.has(s.id)} onChange={(v) => flip(s.id, v)} color={s.id === 'insulin' ? 2 : s.id === 'glucagon' ? 7 : 1} />
          ))}
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {states.map((s) => (
          <EnzymeTile key={s.enzyme.id} s={s} />
        ))}
      </div>
      <p className="text-xs text-muted">▲ more active · ▼ less active · ◆ pulled both ways (the real balance depends on amounts) · • no listed signal acts on it.</p>
    </div>
  )
}

const DIR_OPTIONS: Direction[] = ['up', 'down', 'baseline', 'mixed']
const DIR_TEXT: Record<Direction, string> = { up: 'More active', down: 'Less active', baseline: 'Not directly affected', mixed: 'Pulled both ways' }

function metabolicPredict(rng: Rng): PredictItem {
  for (let tries = 0; tries < 40; tries++) {
    const sig = pick(rng, SIGNALS)
    const enzyme = pick(rng, ENZYMES)
    const st = enzymeState(enzyme, new Set([sig.id]))
    if (st.direction === 'mixed' || (st.direction === 'baseline' && rng() < 0.7)) continue
    const o = shuffled(rng, DIR_OPTIONS.slice(0, 3).map((d) => DIR_TEXT[d]), DIR_OPTIONS.indexOf(st.direction))
    const why = st.direction === 'baseline' ? `None of the textbook regulators of ${enzyme.name} change when only ${sig.label.toLowerCase()} changes.` : st.direction === 'up' ? `Activated by ${st.activators.join(', ')}.` : `Inhibited by ${st.inhibitors.join(', ')}.`
    return {
      setup: `Only one thing changes: ${sig.label} (${sig.hint.toLowerCase()}).`,
      question: `What happens to ${enzyme.name} (${enzyme.pathway.toLowerCase()})?`,
      ...o,
      why,
      reveal: () => <EnzymeTile s={st} />,
    }
  }
  const st = enzymeState(ENZYMES[0], new Set(['highAMP']))
  return { setup: 'Only one thing changes: AMP high.', question: 'What happens to PFK-1?', options: ['More active', 'Less active', 'Not directly affected'], answer: 0, why: `Activated by ${st.activators.join(', ')}.` }
}

function metabolicChallenge(rng: Rng): ChallengeItem {
  for (let tries = 0; tries < 40; tries++) {
    const preset = pick(rng, PRESETS)
    const want = pick(rng, ['up', 'down'] as const)
    const states = ENZYMES.map((e) => enzymeState(e, new Set(preset.signals)))
    const right = states.filter((s) => s.direction === want)
    const wrong = states.filter((s) => s.direction === (want === 'up' ? 'down' : 'up'))
    if (!right.length || wrong.length < 3) continue
    const r = pick(rng, right)
    const ws = shuffled(rng, wrong.map((w) => w.enzyme.name), 0).options.slice(0, 3)
    const o = shuffled(rng, [r.enzyme.name, ...ws], 0)
    return {
      kind: 'choice',
      prompt: `${preset.label.replace(/^\S+\s/, '')} (${preset.signals.map((s) => SIGNALS.find((x) => x.id === s)?.label).join(', ')}). Which enzyme is ${want === 'up' ? 'MORE' : 'LESS'} active?`,
      ...o,
      steps: [
        `${r.enzyme.name}: ${want === 'up' ? `activated by ${r.activators.join(', ')}` : `inhibited by ${r.inhibitors.join(', ')}`}.`,
        ...states.filter((s) => ws.includes(s.enzyme.name)).map((s) => `${s.enzyme.name}: ${s.direction === 'up' ? `activated by ${s.activators.join(', ')}` : `inhibited by ${s.inhibitors.join(', ')}`}.`),
      ],
    }
  }
  return { kind: 'choice', prompt: 'In the fed liver, which enzyme is more active?', options: ['Glycogen synthase', 'Glycogen phosphorylase'], answer: 0, steps: ['Insulin activates glycogen synthase and inhibits glycogen phosphorylase.'] }
}

export const metabolicRegulation: LabModule = {
  id: 'metabolic-regulation',
  subject: 'biochem',
  title: 'Metabolic pathway regulation',
  emoji: '🔀',
  tint: 6,
  blurb: 'Flip insulin, glucagon, ATP, AMP and more and watch the key control enzymes switch on and off, with the reason.',
  codes: ['1D.3', '1D.4', '1D.5', '1D.6', '1D.8'],
  equations: [],
  assumptions: [
    'Qualitative model: each enzyme counts its textbook activators and inhibitors; it shows direction, not size.',
    'Hormone effects are those in liver (glucagon acts on liver, not muscle). Insulin raises fructose-2,6-bisphosphate and glucagon lowers it; insulin or citrate (without glucagon or high AMP) make malonyl-CoA, while glucagon or high AMP lower it.',
    'When signals pull both ways the model says so instead of guessing which wins.',
  ],
  sources: ['Lehninger Principles of Biochemistry, ch. 14–15 and 23 (regulation and hormonal integration of metabolism).'],
  Explore: MetabolicExplore,
  predict: metabolicPredict,
  challenge: metabolicChallenge,
}
