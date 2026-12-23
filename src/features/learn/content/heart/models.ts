import type { SortCard } from '../../SortLab'
/** Heart, vessels and blood for the 3B.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Left ventricle and aorta over one beat of 0.8 s, mm Hg. A smooth model, not a recording. */
export const ventricle = (t: number) => (t > 0.05 && t < 0.41 ? 8 + 112 * Math.sin((Math.PI * (t - 0.05)) / 0.36) : 8)
const rest = (t: number) => 100 * Math.exp(-(t >= 0.3 ? t - 0.3 : t + 0.5) / 2.4)
export const aorta = (t: number) => Math.max(rest(t), t < 0.31 ? ventricle(t) : 0)
export const beat = (t: number) => { const v = ventricle(t), out = t > 0.05 && t < 0.31 && v > rest(t); return { av: v <= 10, semilunar: out, phase: v <= 10 ? 'filling' : out ? 'ejecting' : t < 0.23 ? 'tensing' : 'relaxing' } }
export const SPARK = [
  { id: 'SA node', line: 'The pacemaker in the right atrium. It fires by itself, about 100 times a minute; the vagus nerve holds it at 60 to 80.' },
  { id: 'atria', line: 'Gap junctions hand the signal from cell to cell. Both atria squeeze.' },
  { id: 'AV node', line: 'About 0.1 second of waiting. So the ventricles can fill first.' },
  { id: 'bundle of His', line: 'The only electrical way through the wall, then left and right branches.' },
  { id: 'Purkinje fibers', line: 'Fast fibers from the tip upward: the ventricles wring the blood UP and out.' },
] as const
/** Typical values: pressure (mm Hg), total cross-section (cm²). Speed follows from flow / area. */
export const PIPES = [
  { id: 'arteries', p: 93, area: 20, wall: 'Thick and elastic. Pass the push on.' },
  { id: 'arterioles', p: 60, area: 40, wall: 'Lots of muscle. The taps: here resistance is highest and pressure falls the most.' },
  { id: 'capillaries', p: 25, area: 2500, wall: 'One endothelial cell. Slow flow: time to trade.' },
  { id: 'venules', p: 12, area: 250, wall: 'Collect. White blood cells slip out here.' },
  { id: 'veins', p: 5, area: 80, wall: 'Thin, wide, with valves. Hold about two thirds of the blood.' },
] as const
/** cm per second at a cardiac output of 5 L/min (83 mL/s). */
export const speed = (area: number) => 83 / area
/** Net filtration pressure along a capillary, x from 0 (artery end) to 1. Blood pressure 35 to 15; tissue pressure 0. */
export const blood = (x: number, extra = 0) => 35 + extra - 20 * x
export const filter = (x: number, protein: number, extra = 0) => blood(x, extra) - protein
/** Average over the capillary: above about 1 goes to the lymph. */
export const leak = (protein: number, extra: number) => 25 + extra - protein
/** ABO and Rh: may red cells from donor go into recipient? */
export const TYPES = ['O−', 'O+', 'A−', 'A+', 'B−', 'B+', 'AB−', 'AB+'] as const
export const fits = (donor: string, to: string) => [...'AB'].every((l) => !donor.includes(l) || to.includes(l)) && (!donor.includes('+') || to.includes('+'))
/** Hemoglobin saturation (%). P50 26.6 mm Hg at rest, shifted by acid, CO2, heat, 2,3-BPG. */
export const sat = (p: number, p50 = 26.6) => (100 * p ** 2.8) / (p ** 2.8 + p50 ** 2.8)
export const SHIFT = [{ id: 'at rest', p50: 26.6, t: 40 }, { id: 'hard-working muscle', p50: 35, t: 20 }, { id: 'fetal', p50: 19.5, t: 30 }, { id: 'carbon monoxide', p50: 14, t: 40 }] as const
/** Mean arterial pressure from heart rate, stroke volume (mL) and resistance (mm Hg·min/L). */
export const map = (hr: number, sv: number, r: number) => Math.round(((hr * sv) / 1000) * r)
export const VALVES: SortCard[] = [
  { say: '“Lub”: the ventricles begin to squeeze.', pick: 'AV valves close', why: 'Mitral and tricuspid slam shut. Start of systole.' },
  { say: '“Dup”: the ventricles let go.', pick: 'Semilunar valves close', why: 'Blood in the aorta wants back and pushes them shut. End of systole.' },
  { say: 'Pressure in the ventricle climbs above that in the aorta.', pick: 'Semilunar valves open', why: 'Now blood shoots out.' },
  { say: 'Pressure in the ventricle falls below that in the atrium.', pick: 'AV valves open', why: 'The ventricle fills.' },
]
/** Passage: made-up data. Capillary pressures for three patients (mm Hg) and lymph flow. */
export const EDEMA = [{ id: 'healthy', cap: 25, prot: 24, swell: 'none' }, { id: 'K', cap: 25, prot: 13, swell: 'whole body' }, { id: 'L', cap: 38, prot: 24, swell: 'both legs' }, { id: 'M', cap: 25, prot: 24, swell: 'left arm' }] as const
