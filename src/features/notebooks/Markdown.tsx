import type { ReactNode } from 'react'
import type { Citation } from '@/data/types'
import { prettyChem, splitMath } from '@/lib/math'
import { splitBeyond } from './general'
import { TeX } from './MathText'

/**
 * A small, safe Markdown renderer for AI teaching text: headings, bullet and
 * numbered lists, paragraphs, **bold**, *italic*, `code`, and [n] citation
 * markers. It builds React elements (never raw HTML), so text from the AI or
 * from documents cannot inject markup.
 */
export function Markdown({ text, citations = [], onCite }: { text: string; citations?: Citation[]; onCite?: (c: Citation) => void }) {
  const { main, beyond } = splitBeyond(text)
  if (beyond === null) return <MarkdownBlocks text={text} citations={citations} onCite={onCite} />
  return (
    <div className="space-y-3">
      <MarkdownBlocks text={main} citations={citations} onCite={onCite} />
      {beyond && (
        <section aria-label="Beyond your sources" className="rounded-xl border-2 border-dashed border-tint-2 bg-tint-2-soft p-3">
          <p className="font-semibold text-tint-2">🌐 Beyond your sources</p>
          <p className="mb-2 text-xs text-muted">General MCAT knowledge, not from your pages, so there are no page numbers. Check it against a textbook.</p>
          <MarkdownBlocks text={beyond.replace(/\s?\[\d+(?:\s*[,;–-]\s*\d+)*\]/g, '')} />
        </section>
      )}
    </div>
  )
}

function MarkdownBlocks({ text, citations = [], onCite }: { text: string; citations?: Citation[]; onCite?: (c: Citation) => void }) {
  const byN = new Map(citations.map((c) => [c.n, c]))
  const blocks: ReactNode[] = []
  let list: { ordered: boolean; items: string[] } | null = null
  let para: string[] = []

  const inline = (s: string, key: string) => renderInline(s, key, byN, onCite)
  const flushPara = () => {
    if (para.length) blocks.push(<p key={`p${blocks.length}`}>{inline(para.join(' '), `p${blocks.length}`)}</p>)
    para = []
  }
  const flushList = () => {
    if (!list) return
    const k = `l${blocks.length}`
    const items = list.items.map((it, i) => <li key={i}>{inline(it, `${k}-${i}`)}</li>)
    blocks.push(list.ordered ? <ol key={k} className="list-decimal space-y-1 pl-5">{items}</ol> : <ul key={k} className="list-disc space-y-1 pl-5">{items}</ul>)
    list = null
  }

  for (const raw of text.split('\n')) {
    const line = raw.trimEnd()
    const heading = /^(#{1,4})\s+(.*)$/.exec(line)
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line)
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line)
    if (!line.trim()) {
      flushPara()
      flushList()
    } else if (heading) {
      flushPara()
      flushList()
      const k = `h${blocks.length}`
      blocks.push(
        heading[1].length <= 2 ? (
          <h3 key={k} className="pt-2 text-base font-semibold text-ink">{inline(heading[2], k)}</h3>
        ) : (
          <h4 key={k} className="pt-1 text-sm font-semibold text-ink">{inline(heading[2], k)}</h4>
        ),
      )
    } else if (bullet || numbered) {
      flushPara()
      const ordered = !bullet
      if (list && list.ordered !== ordered) flushList()
      list = list ?? { ordered, items: [] }
      list.items.push((bullet ?? numbered)![1])
    } else if (list && /^\s{2,}/.test(raw)) {
      list.items[list.items.length - 1] += ` ${line.trim()}`
    } else {
      flushList()
      para.push(line.trim())
    }
  }
  flushPara()
  flushList()
  return <div className="space-y-2 text-sm leading-relaxed text-ink">{blocks}</div>
}

function renderInline(s: string, key: string, byN: Map<number, Citation>, onCite?: (c: Citation) => void): ReactNode[] {
  // Formulas first, so * and _ inside LaTeX are not read as Markdown.
  return splitMath(s).flatMap((part, j): ReactNode[] =>
    part.kind === 'math' ? [<TeX key={`${key}-m${j}`} tex={part.tex} display={part.display} />] : renderMarks(prettyChem(part.text), `${key}-t${j}`, byN, onCite),
  )
}

function renderMarks(s: string, key: string, byN: Map<number, Citation>, onCite?: (c: Citation) => void): ReactNode[] {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`|\[\d+\])/g
  let last = 0
  let i = 0
  for (const m of s.matchAll(re)) {
    if (m.index! > last) out.push(s.slice(last, m.index))
    const tok = m[0]
    const k = `${key}-${i++}`
    if (tok.startsWith('**')) out.push(<strong key={k}>{tok.slice(2, -2)}</strong>)
    else if (tok.startsWith('`')) out.push(<code key={k} className="rounded bg-surface-2 px-1 text-[0.85em]">{tok.slice(1, -1)}</code>)
    else if (tok.startsWith('[')) {
      const c = byN.get(Number(tok.slice(1, -1)))
      if (c)
        out.push(
          <button
            key={k}
            type="button"
            onClick={() => onCite?.(c)}
            className="mx-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary/10 px-1.5 align-baseline text-[0.7rem] font-semibold text-primary hover:bg-primary/20"
            aria-label={`Source ${c.n}, page ${c.page}`}
            title={`Page ${c.page}`}
          >
            {c.n}
          </button>,
        )
    } else out.push(<em key={k}>{tok.slice(1, -1)}</em>)
    last = m.index! + tok.length
  }
  if (last < s.length) out.push(s.slice(last))
  return out
}
