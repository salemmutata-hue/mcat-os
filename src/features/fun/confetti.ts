import { isShown } from '@/lib/visibility'
import { getRewards } from '@/features/rewards/store'

const EMOJI = ['🎉', '⭐', '🧬', '🧠', '✨', '🏆', '💪', '🔥']
/**
 * A tiny confetti burst (no library): colored squares fall from the top of the
 * screen and are removed after 2.5 s. Skipped when the system asks for reduced
 * motion. Colors come from the app's tint tokens so they match light and dark.
 */
export function confetti(pieces = 80) {
  if (!isShown('confetti')) return
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  // Rewards → celebration style (only when rewards are on; otherwise the classic confetti).
  const r = getRewards()
  const style = r.on ? r.celebration : 'confetti'
  if (style === 'off') return
  const emoji = style === 'emoji'
  const layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:9999'
  const tints = ['var(--app-tint-1)', 'var(--app-tint-2)', 'var(--app-tint-3)', 'var(--app-tint-4)', 'var(--app-tint-5)', 'var(--app-tint-6)', 'var(--app-accent)']
  for (let i = 0; i < pieces; i++) {
    const p = document.createElement('span')
    const size = 6 + Math.random() * 6
    if (emoji) {
      if (i % 2) continue
      p.textContent = EMOJI[i % EMOJI.length]
      p.style.cssText = `position:absolute;top:-40px;left:${Math.random() * 100}%;font-size:${18 + Math.random() * 18}px`
    } else p.style.cssText = `position:absolute;top:-12px;left:${Math.random() * 100}%;width:${size}px;height:${size * 0.6}px;background:${tints[i % tints.length]};border-radius:2px;opacity:.95`
    layer.appendChild(p)
    p.animate?.(
      [
        { transform: 'translate(0,0) rotate(0deg)' },
        { transform: `translate(${(Math.random() - 0.5) * 240}px, ${window.innerHeight + 40}px) rotate(${(Math.random() - 0.5) * 900}deg)` },
      ],
      { duration: 1400 + Math.random() * 1000, easing: 'cubic-bezier(.2,.6,.4,1)', delay: Math.random() * 250, fill: 'forwards' },
    )
  }
  document.body.appendChild(layer)
  window.setTimeout(() => layer.remove(), 2700)
}
