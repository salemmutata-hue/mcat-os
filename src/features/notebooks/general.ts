import { createContext, useContext } from 'react'

/**
 * True inside an answer made with "Fill gaps" on. There, anything without a
 * page number is general MCAT knowledge, not from the student's own sources.
 */
export const FilledContext = createContext(false)

export const useFilled = () => useContext(FilledContext)

/** Splits a Markdown answer at its "Beyond your sources" heading. */
export function splitBeyond(text: string): { main: string; beyond: string | null } {
  const m = /^##\s+Beyond your sources\s*$/im.exec(text)
  if (!m) return { main: text, beyond: null }
  return { main: text.slice(0, m.index).trimEnd(), beyond: text.slice(m.index + m[0].length).trim() }
}
