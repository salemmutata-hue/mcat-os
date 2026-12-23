import type { SortCard } from '../../SortLab'
/** Reproductive system for the 3B.7 lessons. Tested in src/__tests__/learn.test.tsx. */
const bump = (d: number, at: number, w: number) => Math.exp(-(((d - at) / w) ** 2))
/** Typical 28-day shapes, 0 to 100, day 1 = first day of bleeding. `preg`: hCG keeps the corpus luteum going. */
export const lh = (d: number) => 8 + 92 * bump(d, 13, 1)
export const fsh = (d: number) => 12 + 10 * bump(d, 3, 3) + 30 * bump(d, 13, 1.1)
export const estrogen = (d: number, preg = false) => 8 + 80 * bump(d, 12, 2.4) + 42 * (preg && d > 21 ? 1 + (d - 21) * 0.06 : bump(d, 21, 4))
export const progesterone = (d: number, preg = false) => 4 + 82 * (preg && d > 21 ? 1 : bump(d, 21, 4))
export const phase = (d: number) => (d <= 13 ? 'follicular' : d === 14 ? 'ovulation' : 'luteal')
export const lining = (d: number) => (d <= 5 ? 'menstrual' : d <= 14 ? 'proliferative' : 'secretory')
export const PATH = [
  { id: 'seminiferous tubules', say: 'Sperm are made here, in the testis. Meiosis happens in the wall.' },
  { id: 'epididymis', say: 'A coiled tube, about 6 meters long. Here they mature, learn to swim, and are stored.' },
  { id: 'vas deferens', say: 'A muscular tube that carries them up into the body. A vasectomy cuts it.' },
  { id: 'ejaculatory duct', say: 'Fluid from the seminal vesicles joins in: fructose as fuel.' },
  { id: 'urethra', say: 'The ejaculatory ducts empty into it. The prostate adds alkaline fluid. It serves urine too, but never both at once.' },
  { id: 'penis', say: 'The way out.' },
] as const
export const GLANDS: SortCard[] = [
  { say: 'Delivers fructose, most of the fluid.', pick: 'Seminal vesicles', why: 'Fuel for the mitochondria in the midpiece.' },
  { say: 'Milky alkaline fluid, wraps around the urethra.', pick: 'Prostate', why: 'Protects from the acid in the vagina. When it grows in old age, it squeezes the urethra.' },
  { say: 'Clears the urethra of leftover urine beforehand.', pick: 'Bulbourethral glands', why: 'A small clear drop, before all the others.' },
  { say: 'Makes testosterone.', pick: 'Leydig cells', why: 'Between the tubules, driven by LH.' },
  { say: 'Nourishes the sperm and reports “enough” with inhibin.', pick: 'Sertoli cells', why: 'In the wall of the tubule, driven by FSH.' },
]
export const SEX: SortCard[] = [
  { say: 'SRY switches on', pick: 'Testis', why: 'A gene on the Y. Without it an ovary usually develops.' },
  { say: 'Anti-Müllerian hormone', pick: 'Testis', why: 'From Sertoli cells: the ducts that would become uterus and oviducts disappear.' },
  { say: 'Müllerian ducts stay', pick: 'Ovary', why: 'No AMH: they become oviducts, uterus and upper vagina.' },
  { say: 'Testosterone keeps the Wolffian ducts', pick: 'Testis', why: 'They become epididymis, vas deferens and seminal vesicles.' },
  { say: 'All egg cells are begun before birth', pick: 'Ovary', why: 'Then they wait in prophase I. The testis makes sperm from puberty on, for life.' },
]
export const SHUNTS = [
  { id: 'ductus venosus', x: 'Umbilical vein to the lower vena cava', why: 'past the liver: the placenta has cleaned the blood.' },
  { id: 'foramen ovale', x: 'Right atrium to left atrium', why: 'past the lungs: they’re full of fluid and barely let blood in.' },
  { id: 'ductus arteriosus', x: 'Pulmonary artery to the aorta', why: 'past the lungs: the second exit.' },
] as const
/** Passage: made-up data. Hormones in male rats, percent of the untreated group. */
export const RATS = [{ id: 'untreated', t: 100, lh: 100, fsh: 100 }, { id: 'inhibin injected', t: 99, lh: 98, fsh: 35 }, { id: 'testes removed', t: 4, lh: 410, fsh: 460 }, { id: 'testes removed + testosterone', t: 101, lh: 104, fsh: 230 }] as const
