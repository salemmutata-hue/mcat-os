import { describe, expect, it } from 'vitest'
import { SUBTOPICS } from '@/features/learn/content'
import { isSubtopic } from '@/features/learn/content/library'

const files = import.meta.glob<Record<string, unknown>>('../features/learn/content/*/index.ts', { eager: true })

describe('the course outline', () => {
  it('matches the lessons (after changing them, run: npm run outline)', async () => {
    const dirs = new Map(Object.entries(files).flatMap(([path, m]) => Object.values(m).filter(isSubtopic).map((s) => [s.code, path.split('/').at(-2)!] as const)))
    const lines = SUBTOPICS.map((s) => JSON.stringify({
      code: s.code,
      dir: dirs.get(s.code),
      lessons: s.lessons.map(({ id, title, emoji, covers }) => ({ id, title, emoji, covers })),
      questions: s.questions.map(({ id, level }) => ({ id, level })),
    }))
    await expect(`[\n${lines.join(',\n')}\n]\n`).toMatchFileSnapshot('../features/learn/content/outline.json')
  })
})
