/** Literal class names per study tint, so Tailwind sees every one of them. */
export const TINT = {
  1: { stroke: 'stroke-tint-1', fill: 'fill-tint-1', text: 'text-tint-1', bg: 'bg-tint-1', soft: 'bg-tint-1-soft' },
  2: { stroke: 'stroke-tint-2', fill: 'fill-tint-2', text: 'text-tint-2', bg: 'bg-tint-2', soft: 'bg-tint-2-soft' },
  3: { stroke: 'stroke-tint-3', fill: 'fill-tint-3', text: 'text-tint-3', bg: 'bg-tint-3', soft: 'bg-tint-3-soft' },
  4: { stroke: 'stroke-tint-4', fill: 'fill-tint-4', text: 'text-tint-4', bg: 'bg-tint-4', soft: 'bg-tint-4-soft' },
  5: { stroke: 'stroke-tint-5', fill: 'fill-tint-5', text: 'text-tint-5', bg: 'bg-tint-5', soft: 'bg-tint-5-soft' },
  6: { stroke: 'stroke-tint-6', fill: 'fill-tint-6', text: 'text-tint-6', bg: 'bg-tint-6', soft: 'bg-tint-6-soft' },
  7: { stroke: 'stroke-tint-7', fill: 'fill-tint-7', text: 'text-tint-7', bg: 'bg-tint-7', soft: 'bg-tint-7-soft' },
  8: { stroke: 'stroke-tint-8', fill: 'fill-tint-8', text: 'text-tint-8', bg: 'bg-tint-8', soft: 'bg-tint-8-soft' },
  9: { stroke: 'stroke-tint-9', fill: 'fill-tint-9', text: 'text-tint-9', bg: 'bg-tint-9', soft: 'bg-tint-9-soft' },
  10: { stroke: 'stroke-tint-10', fill: 'fill-tint-10', text: 'text-tint-10', bg: 'bg-tint-10', soft: 'bg-tint-10-soft' },
  11: { stroke: 'stroke-tint-11', fill: 'fill-tint-11', text: 'text-tint-11', bg: 'bg-tint-11', soft: 'bg-tint-11-soft' },
  12: { stroke: 'stroke-tint-12', fill: 'fill-tint-12', text: 'text-tint-12', bg: 'bg-tint-12', soft: 'bg-tint-12-soft' },
} as const

export type Tint = keyof typeof TINT
export const tint = (n: number) => TINT[(((Math.round(n) - 1) % 12) + 1) as Tint] ?? TINT[1]
