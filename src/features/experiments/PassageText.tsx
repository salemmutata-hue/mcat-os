import { MathText } from '@/features/notebooks/MathText'
import { passageBlocks } from './passageBlocks'

/** Passage prose with any results table drawn as a real table. */
export function PassageText({ text }: { text: string }) {
  return (
    <>
      {passageBlocks(text).map((b, i) =>
        b.kind === 'text' ? (
          b.text.startsWith('Source:') ? <SourceNote key={i} text={b.text} /> : <p key={i} className="whitespace-pre-wrap"><MathText text={b.text} /></p>
        ) : (
          <figure key={i} className="overflow-x-auto">
            {b.caption && <figcaption className="mb-1 text-xs font-semibold text-ink">{b.caption}</figcaption>}
            <table className="w-full border-collapse overflow-hidden rounded-lg text-xs">
              <thead>
                <tr className="bg-tint-1-soft">{b.headers.map((h, j) => <th key={j} scope="col" className="border border-line px-2 py-1.5 text-left font-semibold text-ink"><MathText text={h} /></th>)}</tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => <tr key={j} className={j % 2 ? 'bg-surface-2' : ''}>{r.map((c, k) => <td key={k} className="border border-line px-2 py-1.5 text-ink tabular-nums"><MathText text={c} /></td>)}</tr>)}
              </tbody>
            </table>
          </figure>
        ),
      )}
    </>
  )
}

/** The citation under an experiment passage, with its DOI as a link. */
function SourceNote({ text }: { text: string }) {
  const doi = text.match(/doi:(10\.\S+)/)?.[1]?.replace(/[.,;]$/, '')
  const url = doi ? `https://doi.org/${doi}` : text.match(/https:\/\/\S+/)?.[0]
  return (
    <aside className="rounded-lg border-l-4 border-tint-1 bg-tint-1-soft px-3 py-2 text-xs text-ink">
      <p className="whitespace-pre-wrap">📄 {text}</p>
      {url && <a href={url} target="_blank" rel="noreferrer noopener" className="mt-1 inline-block font-medium text-primary hover:underline">Open the paper</a>}
    </aside>
  )
}
