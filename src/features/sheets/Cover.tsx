import { createContext, useContext, useState, type ReactNode } from 'react'
import { Plain } from '@/features/learn/Rich'
import { MathText } from '@/features/notebooks/MathText'
import { cn } from '@/lib/cn'

/** True while "Cover the answers" is on. */
export const CoverContext = createContext(false)

/** Something to recall. Covered, it keeps its size and shows when tapped. */
export function Blank({ children, className }: { children: ReactNode; className?: string }) {
  const covered = useContext(CoverContext)
  const [open, setOpen] = useState(false)
  if (!covered) return <span className={className}>{children}</span>
  if (open) return <span className={cn(className, 'rounded bg-tint-8-soft')}>{children}</span>
  return (
    <button type="button" aria-label="Covered. Tap to show" onClick={() => setOpen(true)} className="inline cursor-pointer rounded border-b-2 border-dashed border-tint-6 bg-tint-6-soft text-left">
      <span aria-hidden className={cn(className, 'opacity-0')}>{children}</span>
    </button>
  )
}

/** Lesson text with **bold**, *italic* and $math$. With `cloze`, the bold words are what gets covered. */
export function SheetText({ text, cloze = false }: { text: string; cloze?: boolean }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) => {
        if (!part) return null
        if (i % 2 === 0) return <Plain key={i} text={part} />
        const bold = <strong className="font-semibold text-ink"><MathText text={part} /></strong>
        return cloze ? <Blank key={i}>{bold}</Blank> : <span key={i}>{bold}</span>
      })}
    </>
  )
}
