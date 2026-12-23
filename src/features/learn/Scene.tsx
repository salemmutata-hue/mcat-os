import { cn } from '@/lib/cn'
import { tint } from '@/features/lab/tints'
import type { World } from './worlds'

/** The illustrated banner of a world: a sun, rolling hills and drifting friends, in the world's colours. */
export function Scene({ world, className }: { world: World; className?: string }) {
  const a = tint(world.tint)
  const b = tint(world.tint2)
  return (
    <svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice" className={cn('block w-full', className)} aria-hidden>
      <rect width="400" height="120" className="fill-surface-2" />
      <rect width="400" height="120" className={a.fill} opacity="0.14" />
      <circle cx="338" cy="30" r="17" className="fill-tint-6" opacity="0.55" />
      <g className="fill-surface" opacity="0.85">
        <ellipse cx="80" cy="26" rx="26" ry="8" />
        <ellipse cx="98" cy="21" rx="16" ry="8" />
        <ellipse cx="236" cy="38" rx="22" ry="6" />
      </g>
      <path d="M0 78 C60 48 110 52 170 74 S300 98 400 58 V120 H0Z" className={b.fill} opacity="0.35" />
      <path d="M0 96 C70 72 150 104 220 88 S340 74 400 92 V120 H0Z" className={a.fill} opacity="0.5" />
      <path d="M0 110 C90 96 160 118 260 106 S360 104 400 108 V120 H0Z" className={a.fill} opacity="0.85" />
      {world.scene.map((e, i) => (
        <text key={e} x={48 + i * 88} y={[92, 82, 96, 86][i]} fontSize="25" textAnchor="middle" className="learn-drift" style={{ animationDelay: `${i * -0.9}s` }}>
          {e}
        </text>
      ))}
    </svg>
  )
}

/** Five crowns: the lessons, then each question level cleared. */
export function Crowns({ n, className }: { n: number; className?: string }) {
  return (
    <span className={cn('inline-flex gap-0.5', className)} role="img" aria-label={`${n} of 5 crowns`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} aria-hidden className={cn('text-sm', i >= n && 'opacity-25 grayscale')}>
          👑
        </span>
      ))}
    </span>
  )
}
