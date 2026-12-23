import type { SortCard } from '../../SortLab'
/** Breathing for the 3B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const JOBS: SortCard[] = [
  { say: 'Stops hairs, dust and pollen right at the entrance.', pick: 'Nose', why: 'Hairs catch the big ones, blood vessels warm the air, mucus moistens it.' },
  { say: 'Closes when you swallow, so that soup doesn’t get into the lungs.', pick: 'Larynx', why: 'The epiglottis is the lid; the vocal cords sit here, too.' },
  { say: 'Stands open like a vacuum hose, thanks to C-shaped rings.', pick: 'Trachea and bronchi', why: 'Cartilage keeps them open. Cilia sweep mucus upward.' },
  { say: 'No cartilage, only smooth muscle. Cramps shut in asthma.', pick: 'Bronchioles', why: 'Acetylcholine and histamine narrow them, epinephrine widens them.' },
  { say: 'One cell thin, wrapped in capillaries.', pick: 'Alveoli', why: 'The only place where gas is really exchanged. Macrophages keep it clean.' },
]
/** Chest box: diaphragm drop in cm (0 to 4). Pressures in mm Hg against the air outside; snapshot while air flows in. */
export const chest = (drop: number) => ({ volume: Math.round((2.4 + drop * 0.5) * 100) / 100, alveolar: drop === 0 ? 0 : -Math.round(drop * 0.4 * 10) / 10, pleural: -Math.round((4 + drop) * 10) / 10 })
/** Pressure needed to keep a bubble open: 2T / r (r in µm, T in mN/m, result in cm H2O). */
export const collapse = (r: number, surfactant: boolean) => Math.round((2 * (surfactant ? (25 * r) / 100 : 50)) / r * 10.2 * 10) / 10
/** Lung volume (L) over time (s): three quiet breaths, then a full one in and out. */
export const SPIRO = { tv: 0.5, irv: 3, erv: 1.2, rv: 1.2 } as const
export const spiro = (t: number) => { const base = 2.4; if (t < 12) return base + 0.25 * (1 - Math.cos((t / 4) * 2 * Math.PI)); if (t < 15) return base + (3.5 * (1 - Math.cos(((t - 12) / 3) * Math.PI))) / 2; if (t < 19) return 1.2 + (4.7 * (1 + Math.cos(((t - 15) / 4) * Math.PI))) / 2; if (t < 22) return 1.2 + (1.2 * (1 - Math.cos(((t - 19) / 3) * Math.PI))) / 2; return base }
/** Typical partial pressures, mm Hg. */
export const PLACES = [
  { id: 'lung', a: 'air in the alveolus', b: 'blood arriving', ao2: 100, ac: 40, bo2: 40, bc: 45 },
  { id: 'muscle', a: 'blood arriving', b: 'cells', ao2: 100, ac: 40, bo2: 40, bc: 45 },
] as const
/** O2 pressure of inhaled air by altitude (km), mm Hg: 21% of the air pressure. */
export const airO2 = (km: number) => Math.round(0.21 * 760 * Math.exp(-km / 7.6))
/** Henry: dissolved gas is proportional to its pressure above the liquid. */
export const dissolved = (p: number, k = 0.003) => p * k
/** Arterial CO2 (mm Hg) and pH from ventilation (1 = normal), bicarbonate held at 24 mM. */
export const co2 = (vent: number) => 40 / vent
export const pH = (vent: number) => 6.1 + Math.log10(24 / (0.03 * co2(vent)))
/** Passage: made-up data. Breaths taken per minute (L/min) with different gases. */
export const GAS = [{ id: 'room air', o2: 21, co2: 0, v: 6 }, { id: 'less oxygen', o2: 16, co2: 0, v: 6.4 }, { id: 'a lot less oxygen', o2: 9, co2: 0, v: 13 }, { id: 'extra CO₂', o2: 21, co2: 4, v: 15 }, { id: 'more CO₂', o2: 21, co2: 6, v: 27 }] as const
