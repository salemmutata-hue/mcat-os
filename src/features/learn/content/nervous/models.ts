/** Nervous system: model facts for the 3A.1 lessons. Tested in src/__tests__/learn.test.tsx. */

export const PLACES = [
  { id: 'brain', name: 'Brain', tint: 2, more: 'Thinks, plans, feels, and controls the glands and inner organs. Together with the spinal cord it is the central nervous system (CNS).' },
  { id: 'cord', name: 'Spinal cord', tint: 5, more: 'The main cable between brain and body. It also answers simple alarms on its own: reflexes.' },
  { id: 'sense', name: 'Sensory nerve fibers', tint: 1, more: 'Bring news in: touch, pain, stretch. Afferent means they ARRIVE at the CNS.' },
  { id: 'motor', name: 'Motor nerve fibers', tint: 7, more: 'Carry orders out to muscles and glands. Efferent means they EXIT the CNS.' },
]

/** What still works after a cut. Reflex = knee jerk or withdrawal; feel = the brain notices; move = on purpose. */
export const CUTS = [
  { id: 'none', name: 'Nothing cut', reflex: true, feel: true, move: true },
  { id: 'sense', name: 'Sensory root', reflex: false, feel: false, move: true },
  { id: 'motor', name: 'Motor root', reflex: false, feel: true, move: false },
  { id: 'cord', name: 'Cord, higher up', reflex: true, feel: false, move: false },
]

export const MODES = {
  calm: { bpm: 50, pupil: 5, air: 10, gut: 2 },
  even: { bpm: 70, pupil: 8, air: 15, gut: 1 },
  alarm: { bpm: 140, pupil: 13, air: 23, gut: 0.15 },
}

/** The passage: heart rate at rest (beats per minute). */
export const HEART = [
  { id: 'No drug', bpm: 70 },
  { id: 'P: blocks acetylcholine at the heart', bpm: 105 },
  { id: 'S: blocks norepinephrine at the heart', bpm: 62 },
  { id: 'P and S together', bpm: 100 },
]

/** Point at fraction f (0 to 1) of the length of a broken line. */
export function along(path: [number, number][], f: number): [number, number] {
  const seg = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1]))
  let d = Math.max(0, Math.min(1, f)) * seg.reduce((a, b) => a + b, 0)
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) return [path[i][0] + ((path[i + 1][0] - path[i][0]) * d) / seg[i], path[i][1] + ((path[i + 1][1] - path[i][1]) * d) / seg[i]]
    d -= seg[i]
  }
  return path[path.length - 1]
}
