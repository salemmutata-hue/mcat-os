import { describe, expect, it } from 'vitest'
import type { ScoreLog } from '@/data/types'
import { baseScore, predictScore } from '@/features/scores/predict'

const CODES = { cp: '4A', cars: 'CARS-1', bb: '1A', ps: '7A' } as const
const answers = (section: keyof typeof CODES, day: string, right: number, wrong: number) => [
  ...Array.from({ length: right }, () => ({ category_codes: [CODES[section]], is_correct: true, answered_at: `${day}T12:00:00` })),
  ...Array.from({ length: wrong }, () => ({ category_codes: [CODES[section]], is_correct: false, answered_at: `${day}T12:00:00` })),
]
const log = (taken_on: string, cp: number): ScoreLog => ({ id: taken_on, user_id: 'u', taken_on, exam_name: 'AAMC FL1', source: 'aamc', chem_phys: cp, cars: null, bio_biochem: null, psych_soc: null, total: 500, notes: null, created_at: '', updated_at: '' })

describe('score prediction (estimate)', () => {
  it('maps percent correct onto 118–132 and needs 20 answers a section', () => {
    expect(baseScore(0)).toBe(118)
    expect(baseScore(1)).toBe(132)
    const p = predictScore([...answers('cp', '2026-12-05', 15, 5), ...answers('bb', '2026-12-05', 10, 5)], [], '2026-12-10')
    expect(p.sections.cp).toMatchObject({ score: 129, lo: 127, hi: 131, answers: 20 }) // 75% → 128.5
    expect(p.sections.bb).toBeNull()
    expect(p.total).toBeNull()
    expect(p.calibratedWith).toBe(0)
  })

  it('totals all four sections', () => {
    const all = (['cp', 'cars', 'bb', 'ps'] as const).flatMap((s) => answers(s, '2026-12-05', 10, 10))
    const p = predictScore(all, [], '2026-12-10')
    expect(p.total).toEqual({ score: 500, lo: 496, hi: 504 })
  })

  it('shifts by how real AAMC scores compared with practice then, capped at 4', () => {
    const list = [...answers('cp', '2026-11-01', 10, 10), ...answers('cp', '2026-12-05', 10, 10)]
    // At 50% the mapping says 125; the real score was 127, so +2.
    const p = predictScore(list, [log('2026-11-02', 127)], '2026-12-10')
    expect(p.sections.cp?.score).toBe(127)
    expect(p.calibratedWith).toBe(1)
    const big = predictScore(list, [log('2026-11-02', 132)], '2026-12-10')
    expect(big.sections.cp?.score).toBe(129) // 125 + 4 cap
  })
})
