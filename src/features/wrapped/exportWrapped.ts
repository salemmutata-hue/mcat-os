import { SECTION_INFO } from '@/features/rewards/badges'
import { pctOf } from '@/lib/stats'
import { signed, summaryLines, type Wrapped } from './wrapped'

/**
 * Exports for MCAT Wrapped: a story-sized picture (1080 × 1920 PNG) drawn on
 * a canvas with the app's own colors, and a stand-alone HTML report that
 * opens in any browser and prints to PDF. No libraries, nothing uploaded.
 */

/** The app's current color tokens, read from the page (so light/dark and themes carry over). */
function tokens() {
  const css = getComputedStyle(document.documentElement)
  const v = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  return {
    ink: v('--app-ink', '#1c2420'),
    surface: v('--app-surface', '#ffffff'),
    tints: [1, 2, 3, 4, 5, 9, 10].map((n) => v(`--app-tint-${n}`, '#2563eb')),
  }
}

export function fileStem(w: Wrapped) {
  return `mcat-wrapped-${w.period.kind}-${w.period.start}`
}

/** Draws the share picture. Returns null where canvas isn't available (e.g. tests). */
export async function wrappedImage(w: Wrapped): Promise<Blob | null> {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const c = tokens()
  const [a, b, d, e, f, , h] = c.tints
  const bg = ctx.createLinearGradient(0, 0, 1080, 1920)
  bg.addColorStop(0, b)
  bg.addColorStop(0.5, d)
  bg.addColorStop(1, e)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, 1080, 1920)
  // Soft circles for depth.
  ctx.globalAlpha = 0.18
  for (const [x, y, r, col] of [[900, 260, 260, a], [120, 980, 220, f], [980, 1500, 300, h]] as const) {
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
  const font = (size: number, weight = 700) => `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`
  ctx.fillStyle = '#ffffff'
  ctx.font = font(44, 600)
  ctx.fillText('MCAT WRAPPED', 80, 150)
  ctx.font = font(64, 800)
  ctx.fillText(w.period.label, 80, 235)

  const t = w.totals
  const big = [
    { n: t.questions.toLocaleString(), l: 'questions answered' },
    { n: pctOf(t.accuracy.rate), l: 'right' },
    { n: t.cards.toLocaleString(), l: 'flashcards reviewed' },
    { n: `${Math.round(t.minutes / 6) / 10}h`, l: 'study time logged' },
  ]
  big.forEach((x, i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const x0 = 80 + col * 470
    const y0 = 330 + row * 250
    ctx.fillStyle = 'rgba(255,255,255,0.16)'
    roundRect(ctx, x0, y0, 440, 220, 36)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = font(96, 800)
    ctx.fillText(x.n, x0 + 36, y0 + 120)
    ctx.font = font(34, 500)
    ctx.fillText(x.l, x0 + 36, y0 + 180)
  })

  const rows: [string, string][] = []
  if (w.mostImproved) rows.push(['📈 Most improved', `${SECTION_INFO[w.mostImproved.section].short} ${signed(w.mostImproved.change!)} pts`])
  if (w.nemesis) rows.push(['👾 Nemesis', `${w.nemesis.code} · ${w.nemesis.misses} misses`])
  if (w.comeback) rows.push(['🔁 Comebacks', `${w.comeback.count} redone right`])
  if (w.productive) rows.push(['⚡ Power hours', w.productive.slot.label])
  rows.push(['🔥 Active days', `${t.activeDays} of ${w.period.days.length}`])
  if (w.mastered.mistakes + w.mastered.cards) rows.push(['🪜 Mastered', `${w.mastered.mistakes} mistakes · ${w.mastered.cards} cards`])
  const recs = w.records.filter((r) => r.isNew)
  if (recs.length) rows.push(['🏆 New records', `${recs.length}`])
  if (w.achievements.length) rows.push(['🏅 Badges', w.achievements.slice(0, 4).map((x) => x.emoji).join(' ')])

  let y = 900
  for (const [k, v] of rows.slice(0, 8)) {
    ctx.fillStyle = 'rgba(255,255,255,0.14)'
    roundRect(ctx, 80, y, 920, 104, 28)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = font(36, 600)
    ctx.fillText(k, 116, y + 66)
    ctx.font = font(36, 800)
    const wv = ctx.measureText(v).width
    ctx.fillText(v, Math.max(540, 964 - wv), y + 66, 420)
    y += 122
  }
  ctx.font = font(28, 500)
  ctx.fillStyle = 'rgba(255,255,255,0.85)'
  ctx.fillText('Every number comes from activity recorded in MCAT OS.', 80, 1860)
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'))
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]!)

/** A stand-alone, colorful HTML report (opens anywhere; print it to save a PDF). */
export function wrappedHtml(w: Wrapped): string {
  const t = w.totals
  const card = (title: string, body: string, hue: number) =>
    `<section style="background:linear-gradient(135deg,hsl(${hue} 80% 55%),hsl(${(hue + 40) % 360} 80% 50%));color:#fff;border-radius:22px;padding:22px 24px;break-inside:avoid;margin:0 0 16px"><h2 style="margin:0 0 8px;font-size:15px;letter-spacing:.08em;text-transform:uppercase;opacity:.9">${esc(title)}</h2>${body}</section>`
  const big = (n: string, l: string) => `<div style="flex:1;min-width:130px"><div style="font-size:40px;font-weight:800">${esc(n)}</div><div style="opacity:.9">${esc(l)}</div></div>`
  const p = (s: string) => `<p style="margin:4px 0;font-size:17px">${esc(s)}</p>`
  const parts: string[] = []
  parts.push(card('The big numbers', `<div style="display:flex;flex-wrap:wrap;gap:16px">${big(t.questions.toLocaleString(), 'questions')}${big(pctOf(t.accuracy.rate), 'right')}${big(t.cards.toLocaleString(), 'flashcards')}${big(`${Math.round(t.minutes / 6) / 10} h`, 'study time')}${big(`${t.activeDays}/${w.period.days.length}`, 'active days')}</div>`, 220))
  parts.push(card('By section', w.sections.map((s) => p(`${SECTION_INFO[s.section].emoji} ${SECTION_INFO[s.section].short}: ${s.now.n ? `${pctOf(s.now.rate)} of ${s.now.n}` : 'no answers'}${s.change != null ? ` (${signed(s.change)} vs the ${w.period.kind} before)` : ''}`)).join(''), 260))
  const lines = summaryLines(w).slice(2, -2)
  parts.push(card('Highlights', lines.map(p).join(''), 300))
  if (w.confused.traps.length || w.confused.types.length || w.confused.pairs.length) {
    parts.push(card('What tripped you up', [...w.confused.traps.map((x) => p(`${x.emoji} ${x.label} × ${x.count}`)), ...w.confused.types.map((x) => p(`${x.label} × ${x.count}`)), ...w.confused.pairs.map((x) => p(`${x.title} (mentioned ${x.hits}×)`))].join(''), 330))
  }
  if (w.records.length) parts.push(card('Personal records (all time)', w.records.map((r) => p(`${r.emoji} ${r.label}: ${r.value} ${r.unit}${r.isNew ? ' · NEW this ' + w.period.kind : ''}`)).join(''), 20))
  if (w.methods.used.length || w.methods.better.length) {
    parts.push(card('Study methods', [...w.methods.used.map((m) => p(`${m.label}: ${m.minutes} min`)), ...w.methods.better.map((m) => p(`${m.emoji} ${m.name}: ${signed(m.points)} points vs your usual on new questions (n=${m.n}, all time)`))].join(''), 160))
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MCAT Wrapped · ${esc(w.period.label)}</title></head><body style="margin:0;background:#faf7f0;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;color:#1c2420"><main style="max-width:760px;margin:0 auto;padding:28px 18px"><h1 style="font-size:34px;margin:0">MCAT Wrapped</h1><p style="margin:4px 0 20px;font-size:18px;color:#5f6b64">${esc(w.period.label)}</p>${parts.join('')}<p style="color:#5f6b64;font-size:13px">Every number comes from activity recorded in MCAT OS. Comparisons need at least 10 answers on each side.</p></main></body></html>`
}

export function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}
