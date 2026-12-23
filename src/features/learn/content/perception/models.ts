/** Seeing more than there is, for the 6A.5 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Size on the retina (arbitrary units): real size over distance. */
export const retinal = (size: number, distance: number) => size / distance
/** What the brain concludes when it takes distance into account. */
export const judged = (onRetina: number, seemsAway: number) => onRetina * seemsAway
/** How far (px) something slides past when you move sideways: near things rush. */
export const slide = (move: number, distance: number) => move / distance
/** Two lamps in turn, gap in milliseconds: what one usually sees. Rounded limits. */
export const phi = (gap: number) => (gap < 30 ? 'both at once' : gap <= 200 ? 'one light that jumps' : 'two lamps, one after the other')
/** The passage: said "I hear a tone" (%). Practice data. */
export const PHONES = [{ id: 'ringing phone', none: 28, soft: 72 }, { id: 'tree', none: 9, soft: 55 }, { id: 'no picture', none: 10, soft: 54 }]
