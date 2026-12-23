import { EQUATIONS, type Equation } from '@/features/equations/equations'

/** Which formulas of the equation sheet belong on which subtopic's summary sheet. */
export const EQUATION_IDS: Record<string, string[]> = {
  '1A.4': ['mm', 'lb', 'kcat'],
  '1C.4': ['recomb', 'hardy'],
  '1D.1': ['gibbs', 'gibbsK', 'gibbsQ'],
  '2A.1': ['osmotic'],
  '3A.2': ['nernstmem'],
  '3A.3': ['ecell', 'nernst'],
  '3B.2': ['co', 'map'],
  '3B.6': ['gfr'],
  '4A.1': ['kin-v', 'kin-x', 'kin-v2'],
  '4A.2': ['newton2', 'weight', 'friction', 'incline', 'centripetal', 'gravity'],
  '4A.3': ['torque'],
  '4A.4': ['work', 'power'],
  '4A.5': ['ke', 'pe', 'spring'],
  '4A.6': ['wave', 'period'],
  '4B.1': ['density', 'pressure', 'hydrostatic', 'buoyancy', 'continuity', 'bernoulli', 'poiseuille'],
  '4B.2': ['co', 'map', 'poiseuille'],
  '4B.3': ['idealgas', 'combinedgas', 'dalton', 'graham'],
  '4C.1': ['coulomb', 'efield', 'voltage'],
  '4C.2': ['ohm', 'epower', 'resist', 'series', 'capacitor'],
  '4C.3': ['magforce'],
  '4C.4': ['ecell', 'gibbsE', 'nernst'],
  '4C.5': ['nernstmem'],
  '4D.1': ['wave', 'decibel', 'doppler'],
  '4D.2': ['photon'],
  '4D.3': ['beer'],
  '4D.4': ['snell', 'lens', 'magnif', 'mirror'],
  '5A.1': ['ph', 'kw', 'kaKb', 'hh'],
  '5A.2': ['molarity'],
  '5A.4': ['hh'],
  '5E.1': ['mm'],
  '5E.2': ['gibbs', 'gibbsK'],
  '5E.3': ['firstlaw', 'pvwork', 'heat', 'latent', 'hess', 'gibbs'],
  '5E.4': ['rate', 'arrhenius', 'gibbsK', 'gibbsQ'],
}

export const equationsFor = (code: string): Equation[] =>
  (EQUATION_IDS[code] ?? []).flatMap((id) => EQUATIONS.find((e) => e.id === id) ?? [])
