/** A photo shrunk in the browser, ready to send to the AI (base64 without the data: prefix). */
export interface PreparedImage {
  mime: 'image/jpeg'
  data: string
  width: number
  height: number
  /** A data: URL for showing it on screen. */
  preview: string
}

/** Fits width × height inside max × max, keeping the shape. */
export function fitSize(width: number, height: number, max: number): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height))
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/**
 * Shrinks a photo to at most `max` pixels on its long side and re-encodes it
 * as JPEG, so a 12 MP phone photo becomes a few hundred KB. HEIC works where
 * the browser can open it (Safari on iPhone/iPad).
 */
export async function shrinkImage(file: Blob, max = 1600, quality = 0.85): Promise<PreparedImage> {
  if (!file.type.startsWith('image/')) throw new Error('That file is not a picture.')
  let bitmap: ImageBitmap
  try {
    bitmap = await createImageBitmap(file)
  } catch {
    throw new Error('This browser could not open that picture. Try a JPEG or PNG (or take the photo again).')
  }
  const size = fitSize(bitmap.width, bitmap.height, max)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser could not prepare the picture.')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, size.width, size.height)
  ctx.drawImage(bitmap, 0, 0, size.width, size.height)
  bitmap.close?.()
  const preview = canvas.toDataURL('image/jpeg', quality)
  return { mime: 'image/jpeg', data: preview.slice(preview.indexOf(',') + 1), preview, ...size }
}
