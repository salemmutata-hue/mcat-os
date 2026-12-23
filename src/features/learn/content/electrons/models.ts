/** Atomic physics used by the 4E.2 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */

/** Ionization energy of hydrogen from the ground state, in eV. */
export const RYDBERG_EV = 13.6
/** Planck's constant times the speed of light, in eV·nm. */
export const HC = 1240
/** Reduced Planck constant (J·s) and electron mass (kg). */
export const HBAR = 1.055e-34
export const ELECTRON_MASS = 9.11e-31

/** Energy of level n in a one-electron atom of nuclear charge z (eV). */
export const levelEnergy = (n: number, z = 1) => (-RYDBERG_EV * z * z) / (n * n)
/** Final minus initial: positive when a photon is absorbed, negative when one is emitted. */
export const jump = (from: number, to: number) => levelEnergy(to) - levelEnergy(from)
export const wavelength = (ev: number) => HC / Math.abs(ev)
export const photonEnergy = (nm: number) => HC / nm

export type Band = 'ultraviolet' | 'violet' | 'blue' | 'green' | 'yellow' | 'orange' | 'red' | 'infrared'
export function bandOf(nm: number): Band {
  if (nm < 400) return 'ultraviolet'
  if (nm < 450) return 'violet'
  if (nm < 500) return 'blue'
  if (nm < 570) return 'green'
  if (nm < 590) return 'yellow'
  if (nm < 620) return 'orange'
  if (nm <= 700) return 'red'
  return 'infrared'
}

/** Hydrogen's visible lines: falls that end on n = 2. */
export const BALMER = [3, 4, 5, 6].map((n) => ({ n, nm: wavelength(jump(n, 2)) }))

export type Sub = 's' | 'p' | 'd' | 'f'
export const SUBS: Sub[] = ['s', 'p', 'd', 'f']
export const orbitalsIn = (l: number) => 2 * l + 1
export const maxInShell = (n: number) => 2 * n * n

const ORDER: [number, number][] = [[1, 0], [2, 0], [2, 1], [3, 0], [3, 1], [4, 0], [3, 2], [4, 1]]
export interface Filled {
  n: number
  l: number
  e: number
}

/** Ground-state configuration for Z = 1 to 36 with the two exceptions in that range. Cations lose their outermost shell first. */
export function configuration(z: number, charge = 0): Filled[] {
  let left = z
  const out: Filled[] = []
  for (const [n, l] of ORDER) {
    if (left <= 0) break
    const e = Math.min(left, 2 * orbitalsIn(l))
    out.push({ n, l, e })
    left -= e
  }
  if (z === 24 || z === 29) {
    out.find((x) => x.n === 4 && x.l === 0)!.e -= 1
    out.find((x) => x.n === 3 && x.l === 2)!.e += 1
  }
  for (let k = 0; k < charge; k++) {
    const last = [...out].filter((x) => x.e > 0).sort((a, b) => b.n - a.n || b.l - a.l)[0]
    if (last) last.e -= 1
  }
  for (let k = 0; k > charge; k--) {
    const room = out.find((x) => x.e < 2 * orbitalsIn(x.l))
    if (room) room.e += 1
    else {
      const [n, l] = ORDER[out.length]
      out.push({ n, l, e: 1 })
    }
  }
  return out.filter((x) => x.e > 0)
}

/** Electrons in each orbital of one subshell, by Hund's rule: one each, then pair up. */
export const boxes = (l: number, e: number) => Array.from({ length: orbitalsIn(l) }, (_, i) => (i < e ? 1 : 0) + (i < e - orbitalsIn(l) ? 1 : 0))
export const unpaired = (c: Filled[]) => c.reduce((s, x) => s + boxes(x.l, x.e).filter((b) => b === 1).length, 0)

const UP = ['⁰', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹']
export const superscript = (n: number) => String(n).split('').map((d) => UP[Number(d)]).join('')
/** Written by shell, the way the MCAT prints it (3d before 4s). */
export const written = (c: Filled[]) => [...c].sort((a, b) => a.n - b.n || a.l - b.l).map((x) => `${x.n}${SUBS[x.l]}${superscript(x.e)}`).join(' ')

const GAS: [number, string][] = [[18, 'Ar'], [10, 'Ne'], [2, 'He']]
export function shorthand(z: number, charge = 0): string {
  const c = configuration(z, charge)
  const total = c.reduce((s, x) => s + x.e, 0)
  const gas = GAS.find(([g]) => g <= total && g <= z)
  if (!gas) return written(c)
  const core = configuration(gas[0])
  const rest = c.filter((x) => !core.some((y) => y.n === x.n && y.l === x.l))
  return `[${gas[1]}]${rest.length ? ` ${written(rest)}` : ''}`
}

/** The MCAT estimate: protons minus the electrons in inner shells. */
export const zeff = (z: number, core: number) => z - core

/** Largest kinetic energy of an ejected electron, or null when the photon is too weak (eV). */
export const photoelectron = (photon: number, work: number) => (photon > work ? photon - work : null)
/** Longest wavelength that can still eject an electron (nm). */
export const thresholdWavelength = (work: number) => HC / work

/** Smallest possible spread in speed (m/s) of an electron confined to dx nanometers. */
export const speedSpread = (dxNm: number) => HBAR / (2 * ELECTRON_MASS * dxNm * 1e-9)

export const SYMBOLS = ['', 'H', 'He', 'Li', 'Be', 'B', 'C', 'N', 'O', 'F', 'Ne', 'Na', 'Mg', 'Al', 'Si', 'P', 'S', 'Cl', 'Ar', 'K', 'Ca', 'Sc', 'Ti', 'V', 'Cr', 'Mn', 'Fe', 'Co', 'Ni', 'Cu', 'Zn', 'Ga', 'Ge', 'As', 'Se', 'Br', 'Kr']

/** Row 3 with covalent radii in picometers. */
export const ROW3 = [
  { z: 11, pm: 166 }, { z: 12, pm: 141 }, { z: 13, pm: 121 }, { z: 14, pm: 111 }, { z: 15, pm: 107 }, { z: 16, pm: 105 }, { z: 17, pm: 102 }, { z: 18, pm: 106 },
]
