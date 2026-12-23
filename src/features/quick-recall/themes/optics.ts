/** Lenses and mirrors, worked out with 1/f = 1/o + 1/i in units of the focal length. */
export interface Setup {
  device: 'convex-lens' | 'concave-lens' | 'concave-mirror' | 'convex-mirror'
  /** Object distance in focal lengths; null shows only parallel rays. */
  distance: number | null
  showImage: boolean
}

/** "convex-lens,3" or "convex-lens,3,image" or just "convex-lens". */
export function parseSetup(code: string): Setup {
  const [device, distance, image] = code.split(',')
  return { device: device as Setup['device'], distance: distance ? Number(distance) : null, showImage: image === 'image' }
}

/** `at` is positive for a real image; `size` is negative when upside down. Null means no image forms. */
export function imageOf({ device, distance }: { device: Setup['device']; distance: number }): { at: number; size: number } | null {
  const f = device === 'convex-lens' || device === 'concave-mirror' ? 1 : -1
  const inverse = 1 / f - 1 / distance
  if (Math.abs(inverse) < 1e-9) return null
  const at = 1 / inverse
  return { at, size: -at / distance }
}

export function describeImage(setup: { device: Setup['device']; distance: number }): string {
  const img = imageOf(setup)
  if (!img) return 'No image, the rays leave parallel'
  const size = Math.abs(img.size)
  return `${img.at > 0 ? 'Real, inverted' : 'Virtual, upright'}, ${Math.abs(size - 1) < 1e-9 ? 'same size' : size > 1 ? 'larger' : 'smaller'}`
}
