import type { ReactNode } from 'react'
import { tint } from '@/features/lab/tints'
import { TeX } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'
import { Blank, SheetText } from './Cover'
import type { Formula, LessonBox, SheetTable } from './sheet'
import { useMarked } from './weak'
import { Flag } from './WeakSpots'

/** A coloured box with a solid title bar, like a printed review sheet. */
export function Box({ title, emoji, color, aside, children }: { title: string; emoji: string; color: number; aside?: ReactNode; children: ReactNode }) {
  const T = tint(color)
  return (
    <section aria-label={title} className="mb-4 break-inside-avoid-page overflow-hidden rounded-2xl border border-line bg-surface">
      <header className={cn('break-after-avoid flex items-center gap-2 px-4 py-2 text-white dark:text-bg', T.bg)}>
        <span aria-hidden>{emoji}</span>
        <h2 className="min-w-0 flex-1 text-sm font-bold">{title}</h2>
        {aside}
      </header>
      <div className="space-y-3 p-4 text-sm text-ink">{children}</div>
    </section>
  )
}

/** Short cells such as −2 or Zeff stay on one line. */
const short = (t: string) => t.length <= 8 && 'whitespace-nowrap'
/** Whole words only: a narrow column must not cut "Mitochondrion". The table scrolls instead. */
const words = 'break-normal [overflow-wrap:normal]'

export function TableBox({ table, color }: { table: SheetTable; color: number }) {
  const marked = useMarked()
  const T = tint(color)
  return (
    <Box title={table.title} emoji={table.emoji} color={color}>
      <div className="-mx-4 -my-4 overflow-x-auto">
        <table className={cn('w-full border-collapse text-left text-sm', table.head.length > 3 && 'min-w-[30rem]')}>
          <thead>
            <tr className={T.soft}>{table.head.map((h) => <th key={h} scope="col" className={cn(words, 'px-3 py-1.5 text-xs font-bold', T.text, short(h))}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {table.rows.map((r, n) => (
              <tr key={n} className={cn('border-t border-line align-top', marked(r))}>
                <th scope="row" className={cn(words, 'px-3 py-1.5 font-semibold', short(r[0]))}><Flag line={r} /><SheetText text={r[0]} /></th>
                {r.slice(1).map((c, i) => <td key={i} className={cn(words, 'px-3 py-1.5', short(c))}><Blank><SheetText text={c} /></Blank></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Box>
  )
}

export function FormulaBox({ formulas, color }: { formulas: Formula[]; color: number }) {
  return (
    <Box title="Formulas" emoji="🧮" color={color}>
      <ul className="space-y-3">
        {formulas.map((f, i) => (
          <li key={i} className="break-inside-avoid">
            <span className="block text-xs font-bold text-muted">{f.name}</span>
            <Blank className="block"><TeX tex={f.tex} display /></Blank>
            {f.note && <span className="block text-xs text-muted"><SheetText text={f.note} /></span>}
          </li>
        ))}
      </ul>
    </Box>
  )
}

function Points({ points }: { points: string[] }) {
  const marked = useMarked()
  return (
    <ul className="mt-1 list-disc space-y-1 pl-4 marker:text-muted">
      {points.map((p, i) => <li key={i} className={cn(marked([p]))}><Flag line={[p]} /><SheetText text={p} cloze /></li>)}
    </ul>
  )
}

export function Mnemonic({ m, color }: { m: LessonBox['mnemonics'][number]; color: number }) {
  const T = tint(color)
  const marked = useMarked()
  return (
    <div className={cn('break-inside-avoid rounded-xl p-3', T.soft)}>
      <p className={cn('font-serif text-base font-bold', T.text)}><span aria-hidden>🧠 </span>“{m.phrase}”</p>
      <ul className="mt-1 space-y-0.5">
        {m.parts.map((p, i) => <li key={i} className={cn(marked([p.cue, p.means]))}><Flag line={[p.cue, p.means]} /><strong>{p.cue}</strong>: <Blank><SheetText text={p.means} /></Blank></li>)}
      </ul>
    </div>
  )
}

/** One lesson on the sheet. `full` adds the key points; `pictures` adds the finished drawings. */
export function LessonPart({ box, color, full, pictures, aside }: { box: LessonBox; color: number; full: boolean; pictures: boolean; aside?: ReactNode }) {
  const T = tint(color)
  const marked = useMarked()
  return (
    <Box title={box.title} emoji={box.emoji} color={color} aside={aside}>
      {box.remember.length > 0 && (
        <ul className={cn('space-y-1 rounded-xl p-3 font-medium', T.soft)} aria-label="Remember">
          {box.remember.map((r, i) => <li key={i} className={cn('flex gap-2', marked([r]))}><span aria-hidden>📌</span><span className="min-w-0"><Flag line={[r]} /><SheetText text={r} /></span></li>)}
        </ul>
      )}
      {full && box.notes.map((n, i) => (
        <div key={i}>
          <h3 className={cn('font-bold', T.text)}>{n.title}</h3>
          <Points points={n.points} />
        </div>
      ))}
      {(pictures || full) && box.figures.map((f, i) => (pictures || f.points.length > 0) && (
        <figure key={i} className="break-inside-avoid">
          <h3 className={cn('mb-1 font-bold', T.text)}>{f.title}</h3>
          {pictures && <f.visual step={f.step} />}
          {full && f.points.length > 0 && <figcaption><Points points={f.points} /></figcaption>}
        </figure>
      ))}
      {box.pairs.length > 0 && (
        <dl className="divide-y divide-line rounded-xl border border-line">
          {box.pairs.map(([a, b], i) => (
            <div key={i} className={cn('grid grid-cols-2 gap-2 px-3 py-1.5', marked([a, b]))}>
              <dt className="font-semibold"><Flag line={[a, b]} /><SheetText text={a} /></dt>
              <dd><Blank><SheetText text={b} /></Blank></dd>
            </div>
          ))}
        </dl>
      )}
      {box.mnemonics.map((m, i) => <Mnemonic key={i} m={m} color={color} />)}
    </Box>
  )
}
