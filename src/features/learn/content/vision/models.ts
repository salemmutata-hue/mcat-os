/** Seeing, for the 6A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Cut = 'none' | 'nerveL' | 'chiasm' | 'tractL' | 'tractR'
/** Which half of the visual field each eye still sees after a cut. */
export function sees(cut: Cut) {
  const all = { L: { left: true, right: true }, R: { left: true, right: true } }
  if (cut === 'nerveL') all.L = { left: false, right: false }
  if (cut === 'chiasm') { all.L.left = false; all.R.right = false }
  if (cut === 'tractL') { all.L.right = false; all.R.right = false }
  if (cut === 'tractR') { all.L.left = false; all.R.left = false }
  return all
}
/** Which side of the brain receives a half of the visual field. */
export const brainSide = (field: 'left' | 'right') => (field === 'left' ? 'right' : 'left')
/** Firing (%) of a cortex cell that likes upright bars, by tilt in degrees. Example curve. */
export const barCell = (tilt: number) => 100 * Math.exp(-(tilt ** 2) / (2 * 18 ** 2))
/** Who sees something: rods need little light, cones much; the fovea has no rods. */
export function seen(bright: boolean, direct: boolean) {
  if (bright) return direct ? 'sharp and in color' : 'blurry, some color'
  return direct ? 'nothing' : 'gray, but visible'
}
/** The passage: single rods. Practice data. */
export const RODS = [
  { id: 'Dark', mv: -38, glu: 100 }, { id: 'Flash of light', mv: -66, glu: 12 }, { id: 'Flash, phosphodiesterase blocked', mv: -39, glu: 97 },
  { id: 'Flash, no transducin', mv: -38, glu: 99 }, { id: 'Dark, no Na⁺ outside', mv: -69, glu: 9 }, { id: 'Flash, vitamin A lacking', mv: -41, glu: 94 },
]
