import { describe, expect, it } from 'vitest'
import type { ScoreLog } from '@/data/types'
import { confidenceMix, loggedRange, sectionTime } from '@/features/exam/examReview'

const q = (correct: boolean | null, secs: number | null, conf: 'certain' | 'guessed' | null = 'certain', selected: number | null = 0) => ({ is_correct: correct, selected, time_seconds: secs, confidence: conf })
const log = (taken_on: string, total: number, source: 'aamc' | 'third_party' = 'aamc', cars: number | null = null): ScoreLog =>
  ({ id: taken_on, user_id: 'u', taken_on, exam_name: 'FL', source, chem_phys: null, cars, bio_biochem: null, psych_soc: null, total, notes: null, created_at: taken_on, updated_at: taken_on })

describe('full-length review', () => {
  it('shows how the time went in a section', () => {
    const t = sectionTime('bb', [q(true, 60), q(true, 100), q(false, 250), q(false, 140), q(null, null, null, null)])
    expect(t.limit).toBe(Math.round(5 * (95 * 60) / 59))
    expect(t.used).toBe(550)
    expect(t.perQuestion).toBe(138)
    expect(t.longOnes).toBe(1)
    expect(t.wrongAvg).toBe(195)
    expect(t.rightAvg).toBe(80)
  })

  it('crosses right/wrong with how sure you were', () => {
    expect(confidenceMix([q(true, 1), q(true, 1, 'guessed'), q(false, 1), q(false, 1), q(false, 1, 'guessed'), q(null, 1)])).toEqual({ rightSure: 1, rightUnsure: 1, wrongSure: 2, wrongUnsure: 1 })
  })

  it('uses only real AAMC scores from the 60 days before the exam', () => {
    const logs = [log('2026-08-01', 495), log('2026-11-01', 505, 'aamc', 125), log('2026-11-20', 510, 'aamc', 127), log('2026-11-25', 520, 'third_party'), log('2026-12-20', 515)]
    expect(loggedRange(logs, '2026-12-10')).toMatchObject({ n: 2, total: [505, 510], from: '2026-11-01', to: '2026-11-20', sections: { cars: [125, 127], chem_phys: null } })
    expect(loggedRange(logs, '2026-08-30')).toMatchObject({ n: 1, total: [495, 495] })
    expect(loggedRange([], '2026-12-10')).toBeNull()
  })
})
