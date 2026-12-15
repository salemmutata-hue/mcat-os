import { describe, expect, it } from 'vitest'
import { percentileLabel, sectionPercentile, totalPercentile } from '@/data/aamcPercentiles'

describe('AAMC percentile ranks (2026–27 table)', () => {
  it('matches the published total table', () => {
    expect(totalPercentile(472)).toBe(0)
    expect(totalPercentile(475)).toBe(1)
    expect(totalPercentile(490)).toBe(20)
    expect(totalPercentile(500)).toBe(48)
    expect(totalPercentile(508)).toBe(74) // AAMC's own example
    expect(totalPercentile(509)).toBe(76)
    expect(totalPercentile(515)).toBe(91)
    expect(totalPercentile(522)).toBe(99)
    expect(totalPercentile(525)).toBe(100)
    expect(totalPercentile(528)).toBe(100)
  })

  it('matches the published section tables', () => {
    expect(sectionPercentile('chem_phys', 118)).toBe(2)
    expect(sectionPercentile('chem_phys', 125)).toBe(56)
    expect(sectionPercentile('cars', 124)).toBe(50)
    expect(sectionPercentile('cars', 128)).toBe(90)
    expect(sectionPercentile('bio_biochem', 126)).toBe(64)
    expect(sectionPercentile('bio_biochem', 131)).toBe(98)
    expect(sectionPercentile('psych_soc', 127)).toBe(65)
    expect(sectionPercentile('psych_soc', 132)).toBe(100)
  })

  it('refuses scores off the scale and labels ranks', () => {
    expect(totalPercentile(471)).toBeNull()
    expect(totalPercentile(500.5)).toBeNull()
    expect(sectionPercentile('cars', 133)).toBeNull()
    expect(percentileLabel(0)).toBe('<1st')
    expect(percentileLabel(91)).toBe('91st')
    expect(percentileLabel(12)).toBe('12th')
    expect(percentileLabel(23)).toBe('23rd')
    expect(percentileLabel(null)).toBeNull()
  })
})
