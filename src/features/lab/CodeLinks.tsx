import { Lightbulb, Map as MapIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { entryByCode } from '@/features/content-map/contentMap'
import { LIBRARY } from '@/features/mnemonics/library'

/** The AAMC category of a subtopic code: 1A.4 → 1A. */
export const categoryOf = (code: string) => code.split('.')[0]

/** Categories that have at least one built-in mnemonic. */
export function mnemonicCategories(codes: string[]): string[] {
  const cats = [...new Set(codes.map(categoryOf))]
  return cats.filter((c) => LIBRARY.some((m) => m.codes.includes(c)))
}

/** Chips to the AAMC Content Map topics and the matching mnemonics. */
export function CodeLinks({ codes, skills }: { codes: string[]; skills?: boolean }) {
  const mn = mnemonicCategories(codes)
  return (
    <div className="flex flex-wrap gap-1.5">
      {codes.map((c) => {
        const e = entryByCode(c)
        return (
          <Link key={c} to={`/content-map/${c}`} title={e?.name} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-tint-1-soft px-2.5 text-xs font-semibold text-tint-1 hover:opacity-80">
            <MapIcon className="h-3.5 w-3.5" aria-hidden />
            AAMC {c}
            {e && <span className="hidden font-normal sm:inline">· {e.name.length > 34 ? `${e.name.slice(0, 32)}…` : e.name}</span>}
          </Link>
        )
      })}
      {mn.map((c) => (
        <Link key={`m${c}`} to={`/mnemonics?code=${c}`} className="inline-flex min-h-8 items-center gap-1 rounded-full bg-tint-4-soft px-2.5 text-xs font-semibold text-tint-4 hover:opacity-80">
          <Lightbulb className="h-3.5 w-3.5" aria-hidden />
          Mnemonics {c}
        </Link>
      ))}
      {skills && (
        <Link to="/mnemonics?section=skills" className="inline-flex min-h-8 items-center gap-1 rounded-full bg-tint-4-soft px-2.5 text-xs font-semibold text-tint-4 hover:opacity-80">
          <Lightbulb className="h-3.5 w-3.5" aria-hidden />
          Research &amp; math mnemonics
        </Link>
      )}
    </div>
  )
}
