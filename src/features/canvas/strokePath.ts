import { getStroke } from 'perfect-freehand'
import type { CanvasStroke } from '@/data/types'
import { triples } from './model'

/** SVG path of a stroke's filled outline (pressure-sensitive for pens). */
export function strokePath(stroke: Pick<CanvasStroke, 'points' | 'size' | 'tool'>, pressure: boolean): string {
  const outline = getStroke(triples(stroke.points), {
    size: stroke.tool === 'highlighter' ? stroke.size * 4 : stroke.size,
    thinning: stroke.tool === 'highlighter' ? 0 : 0.55,
    smoothing: 0.5,
    streamline: 0.45,
    simulatePressure: !pressure && stroke.tool !== 'highlighter',
    last: true,
  })
  if (outline.length < 2) return ''
  let d = `M${outline[0][0].toFixed(1)} ${outline[0][1].toFixed(1)}Q`
  for (let i = 0; i < outline.length; i++) {
    const [x0, y0] = outline[i]
    const [x1, y1] = outline[(i + 1) % outline.length]
    d += `${x0.toFixed(1)} ${y0.toFixed(1)} ${((x0 + x1) / 2).toFixed(1)} ${((y0 + y1) / 2).toFixed(1)} `
  }
  return `${d}Z`
}

/** True when a stroke carries real pen pressure (not the constant 0.5 a mouse or finger reports). */
export function hasPressure(points: number[]): boolean {
  for (let i = 2; i < points.length; i += 3) if (points[i] !== 0.5 && points[i] !== 0) return true
  return false
}
