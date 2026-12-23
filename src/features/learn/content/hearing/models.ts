/** Hearing, for the 6A.3 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Greenwood's map of the human cochlea: x = 0 at the apex (far end), 1 at the base (oval window). */
export const pitchAt = (x: number) => 165.4 * (10 ** (2.1 * x) - 0.88)
export const placeOf = (hz: number) => Math.log10(hz / 165.4 + 0.88) / 2.1
/** How much sooner (millionths of a second) sound reaches the nearer ear. Angle 0 = straight ahead, 90 = side. */
export const earDelay = (deg: number) => { const a = (Math.abs(deg) * Math.PI) / 180; return (0.0875 / 343) * (a + Math.sin(a)) * 1e6 }
/** Pressure gain of the middle ear: area of eardrum over oval window, times the lever of the bones. */
export const gain = (drum = 55, window = 3.2, lever = 1.3) => (drum / window) * lever
/** The passage: softest tone heard (dB), through air and through bone. Practice data. */
export const EARS = [
  { id: 'A', airLow: 5, airHigh: 5, boneLow: 5, boneHigh: 5 }, { id: 'B', airLow: 45, airHigh: 45, boneLow: 5, boneHigh: 5 },
  { id: 'C', airLow: 55, airHigh: 60, boneLow: 55, boneHigh: 60 }, { id: 'D', airLow: 10, airHigh: 65, boneLow: 10, boneHigh: 65 },
]
