import { COURSE } from '@/features/learn/content/library'
import type { Skill } from '../types'
import { ATOMS } from './atoms'
import { ELECTRICITY } from './electricity'
import { MECHANICS } from './mechanics'
import { STOICHIOMETRY } from './stoichiometry'

const place = new Map(COURSE.map((e, i) => [e.code, i]))

/** Every kind of problem, in the order Learn teaches its subtopics. */
export const SKILLS: Skill[] = [...ATOMS, ...STOICHIOMETRY, ...ELECTRICITY, ...MECHANICS].sort((a, b) => place.get(a.code)! - place.get(b.code)!)
export const skillById = (id: string | undefined) => SKILLS.find((s) => s.id === id)
