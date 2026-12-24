import { useEffect, useState } from 'react'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { MAP_ENTRIES, type MapEntry } from '@/features/content-map/contentMap'
import { roadmapOrder } from '@/features/planner/schedule'
import type { LearnSubtopic, SubtopicOutline } from '../types'
import outline from './outline.json'

/**
 * How the app reads the course without downloading all of it. The outline
 * (lesson titles, question ids) is small and always there; the lessons
 * themselves are one file per subtopic, fetched when a page needs them.
 *
 * `outline.json` is made from the lessons: after changing a title, a question
 * id or adding a subtopic, run `npm run outline` (a test fails until you do).
 * App code imports from here; `./index.ts` holds everything at once and is
 * for tests.
 */

/** Every AAMC science subtopic in the order the course teaches it: the Knowledge Map's roadmap, starting with 4E. */
export const COURSE: MapEntry[] = roadmapOrder(CONTENT_CATEGORIES.map((c) => c.code)).flatMap((c) => MAP_ENTRIES.filter((e) => e.category === c))

type Entry = SubtopicOutline & { dir: string }
/** Subtopics that have lessons, in study order. */
export const OUTLINES: Entry[] = outline as Entry[]
const byCode = new Map(OUTLINES.map((s) => [s.code, s]))
export const outlineOf = (code: string | undefined): SubtopicOutline | undefined => byCode.get(code ?? '')

const lessonIndex = new Map(OUTLINES.flatMap((sub) => sub.lessons.map((lesson, index) => [lesson.id, { sub: sub as SubtopicOutline, lesson, index }] as const)))
/** A lesson's title and place, from the outline. */
export const lessonInfo = (id: string | undefined) => lessonIndex.get(id ?? '')

const files = import.meta.glob<Record<string, unknown>>('./*/index.ts')
const loaded = new Map<string, LearnSubtopic>()

export const isSubtopic = (x: unknown): x is LearnSubtopic => !!x && typeof x === 'object' && 'code' in x && 'lessons' in x && 'mindMap' in x

export function register(subs: LearnSubtopic[]) {
  for (const s of subs) loaded.set(s.code, s)
}

/** A subtopic's lessons, once they are loaded (see useLessons). */
export const learnSubtopic = (code: string | undefined) => loaded.get(code ?? '')

export async function loadLessons(codes: string[]): Promise<void> {
  await Promise.all(
    codes.map(async (code) => {
      const entry = byCode.get(code)
      if (!entry || loaded.has(code)) return
      const found = Object.values(await files[`./${entry.dir}/index.ts`]()).find((x): x is LearnSubtopic => isSubtopic(x) && x.code === code)
      if (!found) throw new Error(`The lessons for ${code} could not be read.`)
      register([found])
    }),
  )
}

/** Loads the lessons of these subtopics. `ready` is true at once when they are already here. */
export function useLessons(codes: string[]): { ready: boolean; error: string | null } {
  const key = codes.join(',')
  const [state, setState] = useState<{ key: string; error: string | null } | null>(null)
  const ready = codes.every((c) => loaded.has(c) || !byCode.has(c))
  useEffect(() => {
    if (ready) return
    let off = false
    const end = (error: string | null) => { if (!off) setState({ key, error }) }
    loadLessons(key.split(',')).then(() => end(null), () => end('The lessons could not be downloaded. Check your connection, then reload the page.'))
    return () => { off = true }
  }, [key, ready])
  return { ready, error: !ready && state?.key === key ? state.error : null }
}
