import { describe, expect, it } from 'vitest'
import type { ScoreLog, StudyTask } from '@/data/types'
import { AAMC_NOTE, cleanProgress, emptyProgress, loggedExams, planAamc, replaceable, statuses } from '@/features/aamc/materials'
import { parseDateKey } from '@/lib/dates'

const log = (exam_name: string, taken_on: string, source: 'aamc' | 'third_party' = 'aamc') => ({ exam_name, taken_on, source, total: 500 }) as ScoreLog

describe('AAMC materials', () => {
  it('matches logged AAMC exams by name', () => {
    const got = loggedExams([log('AAMC FL 3', '2026-11-01'), log('Practice Exam 1', '2026-10-01'), log('Unscored Sample Test', '2026-09-01'), log('Blueprint FL 2', '2026-11-05', 'third_party'), log('Full-Length 5', '2026-11-20')])
    expect(got).toEqual({ fl3: '2026-11-01', fl1: '2026-10-01', sample: '2026-09-01', fl5: '2026-11-20' })
  })

  it('cleans stored progress', () => {
    const p = cleanProgress({ v: 1, done: { bio_qp1: 40, nope: 3, chem_qp: -1 }, skip: { sb2: true, sb1: 'yes' }, totals: {}, examDay: 9 })
    expect(p.done).toEqual({ bio_qp1: 40 })
    expect(p.skip).toEqual({ sb2: true })
    expect(p.examDay).toBe(6)
  })

  it('counts a logged exam as done', () => {
    const s = statuses(emptyProgress(), [log('AAMC Practice Exam 2', '2026-11-01')])
    expect(s.find((x) => x.item.id === 'fl2')).toMatchObject({ done: 1, loggedOn: '2026-11-01' })
  })

  it('puts full-lengths weekly, ending a week before test day, with a 2-day review', () => {
    const plan = planAamc({ today: '2026-12-10', examDate: '2027-03-20', progress: emptyProgress(), logs: [], restDays: [0] })
    const fls = plan.tasks.filter((t) => t.task.task_type === 'practice_exam')
    expect(fls).toHaveLength(7)
    expect(fls.at(-1)!.date).toBe('2027-03-13')
    expect(fls.at(-1)!.task.title).toContain('Practice Exam 6')
    expect(fls[0].task.title).toContain('Sample Test')
    expect(fls.every((t) => parseDateKey(t.date).getDay() === 6)).toBe(true)
    // the last four in the final four weeks
    expect(fls.slice(-4).every((t) => t.date >= '2027-02-20')).toBe(true)
    const reviews = plan.tasks.filter((t) => t.task.task_type === 'exam_review')
    expect(reviews).toHaveLength(14)
    expect(plan.tasks.every((t) => t.task.notes === AAMC_NOTE)).toBe(true)
  })

  it('keeps packs before the final four weeks and the Section Bank in the last eight', () => {
    const plan = planAamc({ today: '2026-12-10', examDate: '2027-03-20', progress: emptyProgress(), logs: [], restDays: [0] })
    const packs = plan.tasks.filter((t) => t.itemId === 'bio_qp1')
    expect(packs).toHaveLength(6)
    expect(packs.every((t) => t.date < '2027-02-20')).toBe(true)
    const sb = plan.tasks.filter((t) => t.itemId === 'sb1')
    expect(sb.every((t) => t.date >= '2027-01-23' && t.date <= '2027-03-13')).toBe(true)
    // no Sunday tasks, nothing on a full-length day
    expect(plan.tasks.every((t) => parseDateKey(t.date).getDay() !== 0)).toBe(true)
    const flDays = new Set(plan.tasks.filter((t) => t.task.task_type === 'practice_exam').map((t) => t.date))
    expect(plan.tasks.filter((t) => flDays.has(t.date) && t.task.task_type !== 'practice_exam')).toHaveLength(0)
  })

  it('starts banks where you left off and skips what you mark', () => {
    const p = { ...emptyProgress(), done: { chem_qp: 100 }, skip: { sb1: true, sb2: true, cars_qbank: true } }
    const plan = planAamc({ today: '2026-12-10', examDate: '2027-03-20', progress: p, logs: [], restDays: [] })
    const chem = plan.tasks.filter((t) => t.itemId === 'chem_qp')
    expect(chem.map((t) => t.task.title)).toEqual(['AAMC Chemistry Question Pack: Qs 101–120'])
    expect(plan.tasks.some((t) => t.itemId.startsWith('sb'))).toBe(false)
  })

  it('says which full-lengths do not fit', () => {
    const plan = planAamc({ today: '2026-12-10', examDate: '2027-01-10', progress: emptyProgress(), logs: [], restDays: [] })
    expect(plan.tasks.filter((t) => t.task.task_type === 'practice_exam')).toHaveLength(4)
    expect(plan.notes[0]).toMatch(/Not enough weeks for Unscored Sample Test, Practice Exam 1, Practice Exam 2:/)
  })

  it('replaces only open, future tasks it made', () => {
    const t = (id: string, notes: string | null, status: string, date: string) => ({ id, notes, status, scheduled_date: date }) as StudyTask
    const got = replaceable([t('a', AAMC_NOTE, 'todo', '2026-12-12'), t('b', AAMC_NOTE, 'done', '2026-12-12'), t('c', null, 'todo', '2026-12-12'), t('d', AAMC_NOTE, 'todo', '2026-12-01')], '2026-12-10')
    expect(got.map((x) => x.id)).toEqual(['a'])
  })
})
