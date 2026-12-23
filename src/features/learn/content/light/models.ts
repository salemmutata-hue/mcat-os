/** Light as a wave for the 4D.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const C = 3e8
export const H_EV_NM = 1240
/** Photon energy in eV from the wavelength in nm. */
export const photon = (nm: number) => H_EV_NM / nm
export const frequency = (nm: number) => C / (nm * 1e-9)
export const BANDS = [
  { id: 'gamma', name: 'gamma rays', to: 0.01, use: 'come from nuclei; can break DNA' },
  { id: 'xray', name: 'X-rays', to: 10, use: 'about as short as the distance between atoms' },
  { id: 'uv', name: 'ultraviolet', to: 400, use: 'moves electrons; sunburn' },
  { id: 'visible', name: 'visible light', to: 700, use: 'what your eye catches' },
  { id: 'ir', name: 'infrared', to: 1e6, use: 'makes bonds vibrate; warmth' },
  { id: 'micro', name: 'microwaves', to: 1e9, use: 'turns molecules; oven, radar' },
  { id: 'radio', name: 'radio waves', to: Infinity, use: 'flips nuclei in a magnet; MRI, radio' },
] as const
export const bandOf = (nm: number) => BANDS.find((b) => nm < b.to)!
export const COLORS = [{ name: 'violet', to: 450, tint: 2 }, { name: 'blue', to: 495, tint: 1 }, { name: 'green', to: 570, tint: 5 }, { name: 'yellow', to: 590, tint: 6 }, { name: 'orange', to: 620, tint: 4 }, { name: 'red', to: 701, tint: 7 }] as const
export const colorOf = (nm: number) => (nm < 400 ? null : COLORS.find((c) => nm < c.to) ?? null)
export type Setup = 'double' | 'grating' | 'single'
/** Fringe spacing (double slit, grating) or half the middle band's width (single slit), in mm. nm, mm, m. */
export const spacing = (nm: number, d: number, L: number) => ((nm * 1e-9 * L) / (d * 1e-3)) * 1000
/** Brightness on the screen (0 to 1) y mm from the middle. Double slit and grating with very narrow slits; the grating has 6. */
export function bright(setup: Setup, y: number, nm: number, d: number, L: number) {
  const u = y / spacing(nm, d, L)
  if (setup === 'double') return Math.cos(Math.PI * u) ** 2
  if (setup === 'single') return Math.abs(u) < 1e-9 ? 1 : (Math.sin(Math.PI * u) / (Math.PI * u)) ** 2
  const s = Math.sin(Math.PI * u)
  return Math.abs(s) < 1e-6 ? 1 : (Math.sin(6 * Math.PI * u) / (6 * s)) ** 2
}
/** How strongly a thin film reflects one color, 0 to 1. flips = reflections off a higher n. */
export const film = (nm: number, t: number, n: number, flips: 0 | 1 | 2) => Math.cos(Math.PI * ((2 * n * t) / nm + flips / 2)) ** 2
/** Part of the light of a lamp that gets through two filters at an angle, %. */
export const filters = (deg: number) => 50 * Math.cos((deg * Math.PI) / 180) ** 2
/** The passage: a blue butterfly wing. Practice data. */
export const WING = [{ what: 'dry', nm: '480 (blue)' }, { what: 'wet with alcohol (n = 1.36)', nm: '560 (green)' }, { what: 'dried again', nm: '480 (blue)' }, { what: 'ground to a fine powder', nm: 'none (brown)' }]
