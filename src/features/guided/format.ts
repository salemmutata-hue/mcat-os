import { tint } from '@/features/lab/tints'
import { num } from '@/features/mental-math/problems'

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
export const sup = (n: number) => [...String(n)].map((c) => SUP[c]).join('')

/** At most `sig` significant figures, with thousands separators: 0.25, 58.5, 17,100. */
export const n3 = (v: number, sig = 3) => num(v, sig).replace(/^(−?)(\d+)/, (_, m: string, d: string) => m + d.replace(/\B(?=(\d{3})+$)/g, ','))

/** Scientific notation as plain text: 1.2 × 10²⁴. */
export function sci(v: number, sig = 2): string {
  const [c, e] = v.toExponential(sig - 1).split('e')
  return `${num(Number(c), sig)} × 10${sup(Number(e))}`
}

/** An oxidation number or charge with its sign: +6, −2, 0. */
export const signed = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0')

const STOPS = [8, 1, 2, 4, 6, 5]
/** The colour of a stop on the route, shared with the card of the step that leads there. */
export const stopTint = (i: number) => tint(STOPS[i % STOPS.length])
