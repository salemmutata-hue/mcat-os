import katex from 'katex'
import 'katex/dist/katex.min.css'
import { prettyChem, splitMath } from '@/lib/math'

/**
 * Typesets one formula. KaTeX builds its own HTML from the formula (with
 * `trust: false`, so no links, classes or styles from the text get through),
 * which is why this is the one place AI text becomes HTML.
 */
export function TeX({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = katex.renderToString(tex, { displayMode: display, throwOnError: false, trust: false, strict: 'ignore', output: 'htmlAndMathml' })
  return display ? (
    <span className="my-1 block overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <span dangerouslySetInnerHTML={{ __html: html }} />
  )
}

/** Plain text that may hold $…$ formulas or flattened chemistry ("H2O", "10^-7"). */
export function MathText({ text }: { text: string }) {
  const parts = splitMath(text)
  if (parts.length === 1 && parts[0].kind === 'text') return <>{prettyChem(text)}</>
  return (
    <>
      {parts.map((p, i) => (p.kind === 'math' ? <TeX key={i} tex={p.tex} display={p.display} /> : <span key={i}>{prettyChem(p.text)}</span>))}
    </>
  )
}
