/** Hormone action: model functions for the 3A.7 lessons. Tested in src/__tests__/learn.test.tsx. */

export const KINDS = [
  { id: 'peptide', name: 'Peptide', tint: 1, from: 'amino acids, cut from a longer chain', store: 'in vesicles', blood: 'free', receptor: 'on the surface', works: 'second messengers', eg: 'insulin, glucagon, ADH' },
  { id: 'steroid', name: 'Steroid', tint: 4, from: 'cholesterol', store: 'not at all, made on demand', blood: 'on a carrier', receptor: 'inside the cell', works: 'genes', eg: 'cortisol, estradiol, aldosterone' },
  { id: 'epi', name: 'Epinephrine', tint: 7, from: 'tyrosine', store: 'in vesicles', blood: 'free', receptor: 'on the surface', works: 'second messengers', eg: 'epinephrine, norepinephrine' },
  { id: 'thyroid', name: 'Thyroid hormone', tint: 5, from: 'tyrosine and iodine', store: 'in the gland, bound to a protein', blood: 'on a carrier', receptor: 'inside the cell', works: 'genes', eg: 'T₄, T₃' },
]

/** Effect over time (0 to 1), example curves; rise and fade in minutes. */
export const COURSE = {
  epi: { rise: 0.3, fade: 4 },
  peptide: { rise: 8, fade: 45 },
  steroid: { rise: 120, fade: 1400 },
  thyroid: { rise: 2500, fade: 14000 },
}
export function effect(id: keyof typeof COURSE, t: number) {
  const { rise, fade } = COURSE[id]
  const f = (x: number) => (1 - Math.exp(-x / rise)) * Math.exp(-x / fade)
  const peak = rise * Math.log(1 + fade / rise)
  return f(t) / f(peak)
}

/** Free hormone (nM) when `total` nM meets `carrier` nM of a protein that binds it with Kd (nM). */
export function free(total: number, carrier: number, Kd = 10) {
  const b = total + carrier + Kd
  return total - (b - Math.sqrt(b * b - 4 * total * carrier)) / 2
}
/** Share of the greatest effect: receptors in percent of normal, free hormone, half effect at 20 nM. */
export const answer = (freeNM: number, receptors: number) => ((receptors / 100) * freeNM) / (freeNM + 20)

/** The passage: thyroid axis before and 30 min after an injection of TRH. TSH in mU/L, T4 in nmol/L. */
export const THYROID = [
  { id: 'Healthy', t4: 100, tsh: 2, after: 12 },
  { id: 'Patient 1', t4: 25, tsh: 45, after: 110 },
  { id: 'Patient 2', t4: 25, tsh: 0.3, after: 0.4 },
  { id: 'Patient 3', t4: 25, tsh: 0.5, after: 9 },
  { id: 'Patient 4', t4: 240, tsh: 0.01, after: 0.01 },
]
