/** Static class names for the six study tints (Tailwind needs them spelled out). */
export const TINTS = [
  { ink: 'text-tint-1', soft: 'bg-tint-1-soft', border: 'border-tint-1', fill: 'fill-tint-1-soft', stroke: 'stroke-tint-1', bg: 'bg-tint-1' },
  { ink: 'text-tint-2', soft: 'bg-tint-2-soft', border: 'border-tint-2', fill: 'fill-tint-2-soft', stroke: 'stroke-tint-2', bg: 'bg-tint-2' },
  { ink: 'text-tint-3', soft: 'bg-tint-3-soft', border: 'border-tint-3', fill: 'fill-tint-3-soft', stroke: 'stroke-tint-3', bg: 'bg-tint-3' },
  { ink: 'text-tint-4', soft: 'bg-tint-4-soft', border: 'border-tint-4', fill: 'fill-tint-4-soft', stroke: 'stroke-tint-4', bg: 'bg-tint-4' },
  { ink: 'text-tint-5', soft: 'bg-tint-5-soft', border: 'border-tint-5', fill: 'fill-tint-5-soft', stroke: 'stroke-tint-5', bg: 'bg-tint-5' },
  { ink: 'text-tint-6', soft: 'bg-tint-6-soft', border: 'border-tint-6', fill: 'fill-tint-6-soft', stroke: 'stroke-tint-6', bg: 'bg-tint-6' },
] as const

export const tint = (i: number) => TINTS[((i % TINTS.length) + TINTS.length) % TINTS.length]
