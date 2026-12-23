/** Blood flow for the 4B.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Typical rounded values: peak pressure in mm Hg, speed in cm/s. */
export const STOPS = [
  { name: 'Aorta', p: 120, v: 30, say: 'Wide, elastic, one for all. It stretches with each beat and pushes on between beats.' },
  { name: 'Large arteries', p: 110, v: 20, say: 'Thick walls with muscle. Almost no pressure is lost.' },
  { name: 'Medium arteries', p: 75, v: 8, say: 'They branch again and again.' },
  { name: 'Arterioles', p: 40, v: 2, say: 'Tiny taps with muscle rings. Here lies the greatest resistance.' },
  { name: 'Capillaries, start', p: 30, v: 0.07, say: 'One cell thick. Billions of them. Slow, so there is time to trade.' },
  { name: 'Capillaries, end', p: 16, v: 0.07, say: 'Oxygen out, CO₂ in.' },
  { name: 'Medium veins', p: 12, v: 1, say: 'Thin walls, valves. Most of your blood is waiting in veins.' },
  { name: 'Large veins', p: 4, v: 10, say: 'Hardly any pressure left. Muscles and breathing help it home.' },
]
/** Cardiac output at rest, cm³ per second (about 5 L/min). */
export const Q = 80
export const totalArea = (v: number) => Q / v

export const meanPressure = (sys: number, dia: number) => dia + (sys - dia) / 3
export const cardiacOutput = (rate: number, strokeMl: number) => (rate * strokeMl) / 1000

/** Body as resistances in a row (mm Hg per L/min). Arteriole resistance goes with 1/r⁴. */
const PRE = 2.6, ART = 11, POST = 5
export function tap(r: number, mean = 93) {
  const art = ART / r ** 4
  const flow = mean / (PRE + art + POST)
  return { flow, capillary: flow * POST, resistance: PRE + art + POST }
}
/** Net push out of a capillary at place x (0 start, 1 end). Fluid pressure falls by 14 along the way. */
export const netOut = (x: number, startPressure: number, protein: number) => startPressure - 14 * x - protein
export const leak = (startPressure: number, protein: number) => netOut(0.5, startPressure, protein)

/** The passage: practice data. */
export const DRUG = { before: { map: 93, co: 5, cap: 23 }, after: { map: 70, co: 7, cap: 32 } }
export const resistance = (map: number, co: number) => map / co
