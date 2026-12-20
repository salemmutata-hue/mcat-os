import { tint } from '@/features/notebooks/tints'
import { groupOf } from './nav'

/** The colour of the menu group a page sits in (Home, Settings: tint 5). */
export const pageTint = (path: string) => tint((groupOf(path)?.tint ?? 5) - 1)
