import { describe, expect, it } from 'vitest'
import { passageResults, passageType, statsByType, type CarsAnswer } from '@/features/cars/cars'

const HUM = 'The painter rejected the academy. Her art, like the music and poetry of the Romantic era, sought beauty in imagination; critics called the style a moral failure of aesthetic taste.'
const SOC = 'Economists studied wage data across cities. Migration, labor markets and government policy shaped social class and inequality, the survey of urban population found.'

describe('CARS passage types', () => {
  it('guesses humanities vs social sciences and says unsure when unclear', () => {
    expect(passageType(HUM)).toBe('humanities')
    expect(passageType(SOC)).toBe('social')
    expect(passageType('A short note.')).toBe('unsure')
    expect(passageType(null)).toBe('unsure')
  })

  it('reports accuracy and timed pace by type', () => {
    const a = (id: string, set_id: string, passage: string, is_correct: boolean, time_seconds: number | null) => ({ id, set_id, passage, is_correct, time_seconds, category_codes: [], answered_at: '2026-12-10T10:00:00Z' }) as CarsAnswer
    const rows = statsByType(passageResults([a('1', 's', HUM, true, 300), a('2', 's', HUM, false, 360), a('3', 's', SOC, true, null)]))
    expect(rows.find((r) => r.type === 'humanities')).toMatchObject({ passages: 1, questions: 2, correct: 1, minutesPerPassage: 11, timed: 1 })
    expect(rows.find((r) => r.type === 'social')).toMatchObject({ passages: 1, correct: 1, minutesPerPassage: null })
  })
})
