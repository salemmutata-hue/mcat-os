import type { ReactNode } from 'react'
import { useId } from 'react'

/** The drawings, without any words that give a label away. Coordinates match the spots in parts.ts. */

const line = 'fill-none [stroke-linecap:round] [stroke-linejoin:round]'
const note = 'fill-muted text-[11px] font-semibold'

function Tip({ id, className }: { id: string; className: string }) {
  return <marker id={id} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" className={className} /></marker>
}

const Dots = ({ at, r, className }: { at: [number, number][]; r: number; className: string }) => <>{at.map(([x, y]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r} className={className} />)}</>

function Neuron() {
  return (
    <>
      <g className={`${line} stroke-tint-2`} strokeWidth="9">
        <path d="M92 104 C76 86 70 74 56 52 M66 70 C52 68 44 66 34 56 M84 96 C60 96 44 104 22 98 M80 116 C60 124 44 132 26 140 M50 128 L36 118 M112 80 C110 70 100 62 98 46 M116 78 C124 64 126 58 124 46" />
      </g>
      <path d="M78 104 C84 80 110 72 128 82 C142 92 142 104 150 118 C158 130 164 136 180 138 V150 C160 152 144 150 128 144 C104 150 78 134 78 104 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="3" />
      <circle cx="112" cy="104" r="14" className="fill-tint-1 stroke-tint-1" fillOpacity="0.45" strokeWidth="2.5" />
      <path d="M176 144 C230 146 280 156 338 146" className={`${line} stroke-tint-2`} strokeWidth="8" />
      <g className="fill-tint-6-soft stroke-tint-6" strokeWidth="3">
        <rect x="186" y="131" width="38" height="29" rx="13" />
        <rect x="235" y="134" width="38" height="29" rx="13" />
        <rect x="287" y="134" width="38" height="29" rx="13" />
      </g>
      <path d="M336 146 C352 142 356 132 366 126 M340 146 C354 146 362 144 374 146 M338 147 C350 154 356 162 366 168" className={`${line} stroke-tint-2`} strokeWidth="6" />
      <Dots at={[[368, 125], [376, 146], [368, 169]]} r={8} className="fill-tint-2" />
      <path d="M372 184 C376 216 356 240 326 262" className={`${line} stroke-muted`} strokeWidth="1.5" strokeDasharray="4 5" />
      <path d="M196 220 V244 C196 256 100 250 98 290 C96 326 120 332 150 332 H270 C304 332 322 322 318 288 C314 250 232 256 232 244 V220" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" />
      {[[150, 288], [180, 274], [212, 290], [244, 272], [272, 292], [168, 312], [228, 316]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="13" className="fill-surface stroke-tint-4" strokeWidth="3" />
          <Dots at={[[x - 4, y - 3], [x + 4, y - 3], [x, y + 5]]} r={2.6} className="fill-tint-4" />
        </g>
      ))}
      <Dots at={[[150, 342], [180, 344], [204, 340], [226, 345], [246, 340], [282, 344]]} r={2.8} className="fill-tint-4" />
      <path d="M70 370 C120 356 280 356 350 370 V410 H70 Z" className="fill-tint-10-soft" />
      <path d="M70 370 C120 356 280 356 350 370" className={`${line} stroke-tint-10`} strokeWidth="4" />
      {[128, 170, 212, 254, 296].map((x) => <path key={x} d={`M${x - 8} 351 V356 Q${x} 364 ${x + 8} 356 V351 M${x} 361 V374`} className={`${line} stroke-tint-3`} strokeWidth="4.5" />)}
    </>
  )
}

function Brain() {
  return (
    <>
      <path d="M212 228 C214 252 214 272 226 290 L238 334 H268 C270 306 272 290 276 268 L282 222 Z" className="fill-tint-11-soft stroke-tint-11" strokeWidth="3" />
      <path d="M212 240 C198 254 204 278 226 286 C244 290 262 288 274 278 L278 240 Z" className="fill-tint-11 stroke-tint-11" fillOpacity="0.35" strokeWidth="3" />
      <path d="M262 232 C290 216 346 216 352 238 C356 268 322 284 292 280 C268 276 252 252 262 232 Z" className="fill-tint-8-soft stroke-tint-8" strokeWidth="3" />
      <path d="M274 240 C300 230 330 230 346 238 M272 252 C300 244 330 244 349 250 M280 265 C304 258 326 256 342 262" className={`${line} stroke-tint-8`} strokeWidth="2" />
      <path d="M194 56 C120 44 62 82 52 138 C46 170 62 194 96 198 C120 200 138 190 152 180 L186 158 C182 126 186 90 208 58 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="3" />
      <path d="M208 58 C256 56 300 76 326 108 C314 126 306 142 300 158 L186 158 C182 126 188 92 208 58 Z" className="fill-tint-6-soft stroke-tint-6" strokeWidth="3" />
      <path d="M326 108 C356 136 364 176 352 204 C340 216 318 218 302 214 C296 194 296 174 300 158 C306 142 314 126 326 108 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="3" />
      <path d="M186 158 H300 C296 176 296 196 302 214 C280 228 240 234 200 240 C160 246 122 240 114 214 C112 204 116 198 124 196 C142 190 160 174 186 158 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="3" />
      <path d="M194 56 L208 58 C188 92 182 126 186 158 L166 170 C160 130 168 88 194 56 Z" className="fill-tint-1 stroke-tint-1" fillOpacity="0.55" strokeWidth="2" />
      <path d="M208 58 L228 59 C208 92 202 126 206 158 H186 C182 126 188 92 208 58 Z" className="fill-tint-6 stroke-tint-6" fillOpacity="0.55" strokeWidth="2" />
      <ellipse cx="118" cy="172" rx="21" ry="15" className="fill-tint-4 stroke-tint-4" fillOpacity="0.5" strokeWidth="2.5" />
      <ellipse cx="258" cy="176" rx="25" ry="14" className="fill-tint-7 stroke-tint-7" fillOpacity="0.45" strokeWidth="2.5" />
      <g className={line} strokeWidth="2.5" opacity="0.6">
        <path d="M78 116 C92 96 112 112 122 92 M112 136 C130 146 140 120 152 128 M130 74 C140 86 152 76 156 90" className="stroke-tint-1" />
        <path d="M236 82 C244 100 262 84 276 108 M226 122 C246 136 262 118 284 138" className="stroke-tint-6" />
        <path d="M324 134 C338 146 326 160 342 172 M314 178 C326 184 322 198 338 198" className="stroke-tint-3" />
        <path d="M136 216 C160 206 184 218 214 206 M176 232 C206 222 236 226 276 210" className="stroke-tint-5" />
      </g>
    </>
  )
}

function Eye() {
  const id = useId()
  return (
    <>
      <defs><Tip id={id} className="fill-tint-6" /></defs>
      <path d="M120 98 C160 56 230 48 284 76 C350 112 352 246 292 288 C236 322 160 316 120 270" className="fill-tint-10-soft" />
      <path d="M330 212 L392 236 L386 262 L318 240 Z" className="fill-tint-6-soft stroke-tint-6" strokeWidth="3" />
      <path d="M326 222 L388 245 M322 230 L387 253" className={`${line} stroke-tint-6`} strokeWidth="2" />
      <path d="M120 98 C160 56 230 48 284 76 C330 102 344 160 334 210 M322 244 C314 264 304 280 292 288 C236 322 160 316 120 270" className={`${line} stroke-tint-12`} strokeWidth="6" />
      <path d="M128 104 C166 66 228 60 278 86 C318 108 334 160 326 208 M314 240 C308 256 298 270 286 279 C236 308 168 304 128 264" className={`${line} stroke-tint-7`} strokeWidth="6" />
      <path d="M152 100 C184 74 230 72 272 94 C306 116 324 160 317 208 Q314 226 306 238 C300 252 292 262 280 270 C240 294 188 292 152 268" className={`${line} stroke-tint-4`} strokeWidth="6" />
      <ellipse cx="317" cy="184" rx="6" ry="14" className="fill-tint-6-soft stroke-tint-6" strokeWidth="3" />
      <path d="M118 98 C62 128 62 240 118 270 L124 262 C80 232 80 136 124 106 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="3" />
      <path d="M122 108 C84 138 84 230 122 260 L118 212 V156 Z" className="fill-tint-10" opacity="0.18" />
      <path d="M124 110 L108 162 M108 206 L124 258" className={`${line} stroke-tint-8`} strokeWidth="8" />
      <path d="M122 106 Q142 108 138 130 L128 134 Z M122 262 Q142 260 138 238 L128 234 Z" className="fill-tint-3 stroke-tint-3" strokeWidth="3" />
      <path d="M136 132 L138 146 M136 236 L138 222" className="stroke-tint-3" strokeWidth="2" />
      <ellipse cx="138" cy="184" rx="17" ry="39" className="fill-tint-6-soft stroke-tint-6" strokeWidth="3" />
      <path d="M12 184 H54" className="stroke-tint-6" strokeWidth="4" markerEnd={`url(#${id})`} />
    </>
  )
}

function Ear() {
  const id = useId()
  return (
    <>
      <defs><Tip id={id} className="fill-tint-6" /></defs>
      <path d="M176 110 H252 V228 L236 236 C240 258 252 280 276 300 L262 310 C230 288 206 258 200 232 L176 222 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="2.5" />
      <path d="M84 160 C86 108 78 76 50 82 C22 90 22 150 34 190 C42 226 52 262 74 254 C90 246 82 226 84 208 Z" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" />
      <path d="M70 118 C62 98 46 104 46 128 C46 160 60 158 58 186 C56 210 66 226 72 230" className={`${line} stroke-tint-4`} strokeWidth="3" />
      <path d="M78 164 C110 160 140 160 168 158 V212 C140 210 110 206 78 204 Z" className="fill-tint-4-soft stroke-tint-4" strokeWidth="3" />
      <path d="M170 154 Q182 184 172 218" className={`${line} stroke-tint-7`} strokeWidth="6" />
      <path d="M190 134 C180 130 180 146 188 150 L180 186" className={`${line} stroke-tint-1`} strokeWidth="9" />
      <path d="M198 140 H214 C222 146 220 158 217 170" className={`${line} stroke-tint-5`} strokeWidth="9" />
      <path d="M218 173 L246 164 M218 173 L246 187 M247 162 V190" className={`${line} stroke-tint-2`} strokeWidth="5" />
      <path d="M254 130 C266 122 284 124 292 138 C346 136 364 176 346 216 C328 252 276 248 264 220 L254 214 Z" className="fill-tint-10-soft stroke-tint-10" strokeWidth="3" />
      <path d="M288 206 C288 172 338 168 340 204 C340 236 296 238 298 208 C300 188 328 188 328 206 C326 220 310 218 312 206" className={`${line} stroke-tint-10`} strokeWidth="5" />
      <g className={`${line} stroke-tint-8`} strokeWidth="8">
        <path d="M264 130 C232 82 262 52 284 82 C290 96 284 114 278 128" />
        <path d="M280 128 C278 72 316 62 322 92 C322 112 304 124 292 136" />
        <path d="M288 134 C304 108 348 96 348 122 C344 142 318 142 296 144" />
      </g>
      <path d="M253 162 V190" className="stroke-tint-6" strokeWidth="6" />
      <path d="M257 198 L268 214" className="stroke-tint-7" strokeWidth="6" />
      <path d="M344 170 C362 166 376 170 398 158 M346 182 C364 180 380 182 398 174" className={`${line} stroke-tint-6`} strokeWidth="6" />
      <path d="M88 184 H140" className="stroke-tint-6" strokeWidth="3" strokeDasharray="6 5" markerEnd={`url(#${id})`} />
    </>
  )
}

function Heart() {
  const id = useId()
  return (
    <>
      <defs><Tip id={`${id}b`} className="fill-tint-1" /><Tip id={`${id}r`} className="fill-tint-7" /></defs>
      <path d="M80 160 C96 134 150 140 170 150 H260 C290 136 340 148 344 196 C352 262 330 340 218 398 C130 378 92 320 90 254 C70 230 68 186 80 160 Z" className="fill-tint-7 stroke-tint-7" fillOpacity="0.3" strokeWidth="3" />
      <path d="M82 412 V232" className="stroke-tint-1" strokeWidth="26" />
      <path d="M306 146 L120 146" className="stroke-tint-1" strokeWidth="18" />
      <path d="M120 40 V176" className="stroke-surface" strokeWidth="32" />
      <path d="M120 40 V176" className="stroke-tint-1" strokeWidth="26" />
      <path d="M380 180 H310 M380 206 H310" className="stroke-tint-7" strokeWidth="13" />
      <path d="M88 168 C108 152 150 160 164 172 C172 200 168 230 162 248 H108 C84 240 74 196 88 168 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="3" />
      <path d="M256 172 C280 158 318 164 326 188 C330 214 322 238 312 248 H252 C246 224 246 196 256 172 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth="3" />
      <path d="M231 250 C232 210 190 190 190 128 C190 48 296 42 306 112" className={`${line} stroke-surface`} strokeWidth="34" />
      <path d="M231 250 C232 210 190 190 190 128 C190 48 296 42 306 112" className={`${line} stroke-tint-7 [stroke-linecap:butt]`} strokeWidth="28" />
      <path d="M306 110 V136" className="stroke-tint-7" strokeWidth="28" />
      <path d="M187 250 C188 206 240 210 240 146 H338" className={`${line} stroke-surface [stroke-linecap:butt]`} strokeWidth="32" />
      <path d="M187 250 C188 206 240 210 240 146 H338" className={`${line} stroke-tint-1 [stroke-linecap:butt]`} strokeWidth="26" />
      <path d="M108 254 H200 V306 C202 330 200 350 196 366 C144 350 110 312 108 254 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="3" />
      <path d="M218 254 H308 C306 300 280 342 222 366 C216 340 218 300 218 254 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth="3" />
      <g className={`${line} stroke-ink`} strokeWidth="4">
        <path d="M112 248 L130 262 M158 248 L138 262" />
        <path d="M256 248 L276 262 M304 248 L284 262" />
        <path d="M176 242 L185 252 M198 242 L189 252" />
        <path d="M220 242 L229 252 M242 242 L233 252" />
      </g>
      <g className={line} strokeWidth="3">
        <path d="M120 56 V88" className="stroke-surface" />
        <path d="M150 276 V300" className="stroke-tint-1" markerEnd={`url(#${id}b)`} />
        <path d="M266 268 V288" className="stroke-tint-7" markerEnd={`url(#${id}r)`} />
      </g>
    </>
  )
}

function Nephron() {
  const id = useId()
  return (
    <>
      <defs><Tip id={`${id}r`} className="fill-tint-7" /><Tip id={`${id}y`} className="fill-tint-6" /></defs>
      <rect width="400" height="216" className="fill-tint-4-soft" />
      <rect y="216" width="400" height="224" className="fill-tint-3-soft" />
      <text x="312" y="208" textAnchor="middle" className={note}>cortex</text>
      <text x="312" y="232" textAnchor="middle" className={note}>medulla</text>
      <path d="M70 142 C40 160 60 180 100 178 C160 178 184 190 184 230 V376 C184 420 286 420 286 376 V170" className={`${line} stroke-tint-7`} strokeWidth="5" strokeOpacity="0.75" />
      <path d="M150 112 C172 112 160 84 178 86 C196 90 182 122 202 118 C218 112 200 84 218 88 C234 94 216 130 214 160 V350 C214 392 256 392 256 350 V150 C256 126 270 134 272 112 C274 88 290 92 290 110 C292 130 306 126 306 106 C306 84 322 82 330 92 L350 98" className={`${line} stroke-tint-6`} strokeWidth="19" />
      <path d="M150 112 C172 112 160 84 178 86 C196 90 182 122 202 118 C218 112 200 84 218 88 C234 94 216 130 214 160 V350 C214 392 256 392 256 350 V150 C256 126 270 134 272 112 C274 88 290 92 290 110 C292 130 306 126 306 106 C306 84 322 82 330 92 L350 98" className={`${line} stroke-tint-6-soft`} strokeWidth="13" />
      <path d="M350 64 V436" className="stroke-tint-5" strokeWidth="26" />
      <path d="M350 64 V436" className="stroke-tint-5-soft" strokeWidth="19" />
      <path d="M336 98 H352" className="stroke-tint-6-soft" strokeWidth="13" />
      <circle cx="120" cy="112" r="38" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" />
      <path d="M148 104 H164 V120 H148 Z" className="fill-tint-6-soft" />
      <path d="M22 78 C50 80 70 88 98 100" className={`${line} stroke-tint-7`} strokeWidth="13" />
      <path d="M98 124 C80 130 60 142 24 146" className={`${line} stroke-tint-7`} strokeWidth="7" />
      <path d="M96 100 C110 82 124 90 118 102 C112 114 134 82 142 98 C146 110 120 108 128 120 C140 132 146 116 136 134 C124 142 124 122 114 130 C102 140 94 130 108 118 C112 110 100 116 96 124" className={`${line} stroke-tint-7`} strokeWidth="7" />
      <g className={line} strokeWidth="2.5">
        <path d="M30 79 C48 80 62 85 78 91" className="stroke-surface" />
        <path d="M44 156 L26 158" className="stroke-tint-7" markerEnd={`url(#${id}r)`} />
        <path d="M12 66 L32 68" className="stroke-tint-7" markerEnd={`url(#${id}r)`} />
        <path d="M214 230 V262 M256 262 V230 M350 290 V318" className="stroke-tint-4" markerEnd={`url(#${id}y)`} />
      </g>
    </>
  )
}

function Digestive() {
  return (
    <>
      <path d="M166 20 C160 -4 240 -4 234 20 C238 50 234 74 222 84 V104 C262 112 312 116 318 150 L306 462 H94 L82 150 C88 116 138 112 178 104 V84 C166 74 162 50 166 20 Z" className="fill-surface-2 stroke-line" strokeWidth="3" />
      <path d="M184 46 Q200 40 216 46 Q200 60 184 46 Z" className="fill-tint-7 stroke-tint-7" strokeWidth="2" />
      <g className="fill-tint-6 stroke-tint-6"><ellipse cx="178" cy="70" rx="8" ry="5" /><ellipse cx="222" cy="70" rx="8" ry="5" /></g>
      <path d="M200 54 V160 C200 172 210 176 218 180" className={`${line} stroke-tint-3`} strokeWidth="11" />
      <path d="M130 296 V400 C130 408 134 412 140 412 C150 412 150 400 150 396 M130 300 C126 284 140 286 160 294 C190 304 220 304 250 290 C270 282 276 288 274 304 V380 C274 404 244 396 226 402 C206 406 200 406 200 418" className={`${line} stroke-tint-11`} strokeWidth="19" />
      <path d="M130 296 V400 M130 300 C126 284 140 286 160 294 C190 304 220 304 250 290 C270 282 276 288 274 304 V380 C274 404 244 396 226 402" className={`${line} stroke-tint-11-soft`} strokeWidth="11" strokeDasharray="1 14" />
      <path d="M200 412 V446" className="stroke-tint-4" strokeWidth="20" />
      <path d="M196 318 H240 C254 318 254 334 240 334 H168 C154 334 154 350 168 350 H238 C252 350 252 366 238 366 H168 C156 366 156 382 170 382 H210 C230 382 190 392 156 390" className={`${line} stroke-tint-5`} strokeWidth="11" />
      <path d="M196 242 C172 238 166 256 172 274 C178 290 204 280 214 288 C222 296 218 312 200 318" className={`${line} stroke-tint-1`} strokeWidth="13" />
      <path d="M190 262 C206 240 240 252 262 244 C280 236 292 240 288 248 C276 262 220 270 196 276 Z" className="fill-tint-6-soft stroke-tint-6" strokeWidth="3" />
      <path d="M212 172 C222 160 262 158 270 186 C276 222 240 250 200 250 L198 234 C216 234 226 226 222 208 C220 192 206 188 212 172 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" />
      <path d="M100 178 C112 158 180 162 212 176 C204 198 176 206 158 220 C138 236 108 236 102 220 C96 206 94 190 100 178 Z" className="fill-tint-4 stroke-tint-4" fillOpacity="0.6" strokeWidth="3" />
      <path d="M152 218 C146 230 148 242 158 242 C168 240 168 226 162 216 Z" className="fill-tint-8 stroke-tint-8" strokeWidth="2" />
      <path d="M160 238 C164 250 168 252 172 258" className={`${line} stroke-tint-8`} strokeWidth="3" />
      <path d="M199 231 V253" className="stroke-ink" strokeWidth="6" />
    </>
  )
}

function Sarcomere() {
  const rows = [96, 132, 168]
  const thick = [114, 150]
  const zig = (x: number) => `M${x} 78 l6 9 l-12 18 l12 18 l-12 18 l12 18 l-12 18 l6 9`
  const bracket = (x1: number, x2: number, y: number) => `M${x1} ${y - 8} V${y} H${x2} V${y - 8}`
  return (
    <>
      <g className={`${line} stroke-tint-8`} strokeWidth="2.5">
        {thick.map((y) => <path key={y} d={`M62 ${y} l6 -5 l6 10 l6 -10 l6 10 l6 -10 l6 10 l6 -10 l6 5 M338 ${y} l-6 -5 l-6 10 l-6 -10 l-6 10 l-6 -10 l-6 10 l-6 -10 l-6 5`} />)}
      </g>
      {rows.map((y) => <path key={y} d={`M10 ${y} H160 M240 ${y} H390`} className={`${line} stroke-tint-1`} strokeWidth="5" />)}
      {thick.map((y) => (
        <g key={y}>
          <path d={`M112 ${y} H288`} className={`${line} stroke-tint-7`} strokeWidth="9" />
          {[122, 136, 150, 250, 264, 278].map((x) => <path key={x} d={`M${x} ${y} l${x < 200 ? -5 : 5} -10 M${x + 4} ${y} l${x < 200 ? -5 : 5} 10`} className={`${line} stroke-tint-7`} strokeWidth="4" />)}
        </g>
      ))}
      <path d="M200 84 V180" className="stroke-tint-2" strokeWidth="5" />
      <path d={`${zig(60)} ${zig(340)}`} className={`${line} stroke-ink`} strokeWidth="5" />
      <path d={`${bracket(10, 110, 204)} ${bracket(162, 238, 204)}`} className={`${line} stroke-tint-5`} strokeWidth="3" />
      <path d={bracket(112, 288, 226)} className={`${line} stroke-tint-4`} strokeWidth="3" />
      <path d="M20 274 H380" className="stroke-line" strokeWidth="2" strokeDasharray="5 6" />
      <path d="M30 394 H370" className={`${line} stroke-tint-7`} strokeWidth="13" />
      <path d="M170 392 L186 372 M290 392 L306 372" className={`${line} stroke-tint-7`} strokeWidth="6" />
      <ellipse cx="190" cy="370" rx="13" ry="9" className="fill-tint-7" transform="rotate(-35 190 370)" />
      <ellipse cx="310" cy="370" rx="13" ry="9" className="fill-tint-7" transform="rotate(-35 310 370)" />
      {Array.from({ length: 21 }, (_, i) => <circle key={i} cx={40 + i * 16} cy={342 + (i % 2) * 7} r="9.5" className="fill-tint-1-soft stroke-tint-1" strokeWidth="2.5" />)}
      <path d="M32 340 C70 330 100 344 140 336 S210 344 250 336 S330 344 368 336" className={`${line} stroke-tint-5`} strokeWidth="5" />
      {[118, 254].map((x) => <Dots key={x} at={[[x - 8, 332], [x + 4, 327], [x + 6, 337]]} r={6.5} className="fill-tint-6" />)}
    </>
  )
}

function Cell() {
  const ribosomes: [number, number][] = [[136, 290], [150, 300], [164, 292], [154, 314], [138, 308], [226, 98], [240, 104]]
  return (
    <>
      <path d="M36 200 C28 96 110 44 200 46 C300 46 372 104 370 200 C370 296 300 350 202 350 C100 350 42 300 36 200 Z" className="fill-tint-10-soft stroke-tint-10" strokeWidth="6" />
      <circle cx="196" cy="184" r="54" className="fill-tint-2-soft stroke-tint-2" strokeWidth="5" />
      <circle cx="196" cy="184" r="47" className="fill-none stroke-tint-2" strokeWidth="2" strokeDasharray="26 5" />
      <circle cx="214" cy="198" r="15" className="fill-tint-2" />
      <path d="M166 170 c10 -14 14 8 24 -6 s12 6 20 -4 M168 196 c8 -10 12 8 18 0" className={`${line} stroke-tint-2`} strokeWidth="3" />
      <g className={`${line} stroke-tint-1`} strokeWidth="7">
        <path d="M258 142 C278 164 278 204 258 228 M276 136 C298 162 298 208 274 236 M294 134 C318 164 316 206 292 238" />
      </g>
      <Dots at={[[272, 168], [274, 190], [268, 212], [262, 152], [292, 166], [294, 188], [288, 212], [284, 146], [312, 168], [313, 190], [306, 214], [304, 148], [266, 184], [286, 178]]} r={3.6} className="fill-ink" />
      <g className={`${line} stroke-tint-6`} strokeWidth="7">
        <path d="M132 214 C108 214 104 230 122 236 C142 242 142 256 122 258 C100 260 92 246 78 254 M122 236 C106 238 92 226 82 234 M122 258 C120 270 106 276 96 270" />
      </g>
      <g className={`${line} stroke-tint-4`} strokeWidth="8">
        <path d="M242 262 C262 252 284 252 304 262 M240 276 C262 266 286 266 308 276 M244 290 C264 280 284 280 304 290 M252 303 C268 295 282 295 296 303" />
      </g>
      <Dots at={[[320, 270], [318, 292], [230, 284], [312, 304]]} r={5} className="fill-tint-4" />
      {([[108, 114, -28], [246, 326, 8]] as const).map(([x, y, a]) => (
        <g key={x} transform={`rotate(${a} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="33" ry="16" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" />
          <path d={`M${x - 24} ${y - 2} l7 -7 l6 15 l7 -17 l7 17 l7 -17 l7 15 l6 -8`} className={`${line} stroke-tint-7`} strokeWidth="3" />
        </g>
      ))}
      <circle cx="198" cy="296" r="18" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" />
      <text x="198" y="300" textAnchor="middle" className="fill-ink text-[10px] font-bold">pH 5</text>
      <circle cx="76" cy="196" r="18" className="fill-tint-8-soft stroke-tint-8" strokeWidth="4" />
      <text x="76" y="200" textAnchor="middle" className="fill-ink text-[10px] font-bold">H₂O₂</text>
      <g className="fill-tint-5-soft stroke-tint-5" strokeWidth="3">
        <rect x="272" y="86" width="14" height="30" rx="3" transform="rotate(20 279 101)" />
        <rect x="288" y="98" width="30" height="13" rx="3" transform="rotate(20 303 105)" />
      </g>
      <path d="M278 92 L274 110 M294 100 L312 107" className="stroke-tint-5" strokeWidth="2" />
      <Dots at={ribosomes} r={3.8} className="fill-ink" />
    </>
  )
}

function Fork() {
  const id = useId()
  const rungs = (from: number, to: number, y1: (x: number) => number, y2: (x: number) => number) => Array.from({ length: Math.floor((to - from) / 13) + 1 }, (_, i) => from + i * 13).map((x) => <path key={x} d={`M${x} ${y1(x)} V${y2(x)}`} className="stroke-line" strokeWidth="3" />)
  return (
    <>
      <defs><Tip id={id} className="fill-tint-7" /><Tip id={`${id}b`} className="fill-tint-5" /></defs>
      {rungs(26, 200, () => 88, () => 102)}
      {rungs(26, 88, () => 300, () => 314)}
      {rungs(130, 184, () => 288, () => 302)}
      <g className={`${line} stroke-tint-12`} strokeWidth="7">
        <path d="M20 86 H206 C244 86 262 184 288 184 C310 184 316 196 330 190 C346 182 352 196 366 190 C378 184 386 194 394 190" />
        <path d="M20 316 H110 C150 314 210 300 236 250 C252 214 268 198 288 198 C310 198 316 184 330 190 C346 198 352 182 366 190 C378 196 386 186 394 190" />
      </g>
      <path d="M20 104 H188" className={`${line} stroke-tint-7`} strokeWidth="7" />
      <path d="M90 118 H150" className="stroke-tint-7" strokeWidth="3" markerEnd={`url(#${id})`} />
      <text x="20" y="124" className={note}>5′</text>
      <path d="M52 300 H22 M126 300 H66" className={`${line} stroke-tint-5`} strokeWidth="7" />
      <path d="M116 286 H80" className="stroke-tint-5" strokeWidth="3" markerEnd={`url(#${id}b)`} />
      <path d="M22 272 V264 H190 V272" className={`${line} stroke-tint-5`} strokeWidth="2.5" />
      <text x="20" y="288" className={note}>3′</text>
      <path d="M142 298 L188 280" className={`${line} stroke-tint-4`} strokeWidth="8" />
      <ellipse cx="212" cy="100" rx="21" ry="27" className="fill-tint-6 stroke-tint-6" fillOpacity="0.55" strokeWidth="3" />
      <ellipse cx="206" cy="268" rx="17" ry="14" className="fill-tint-3 stroke-tint-3" fillOpacity="0.55" strokeWidth="3" />
      <path d="M268 166 L308 178 V202 L268 216 Z" className="fill-tint-2 stroke-tint-2" fillOpacity="0.6" strokeWidth="3" />
      <Dots at={[[232, 116], [242, 140], [252, 162], [246, 230], [236, 250]]} r={7.5} className="fill-tint-8" />
      <circle cx="356" cy="190" r="20" className="fill-tint-10 stroke-tint-10" fillOpacity="0.4" strokeWidth="3" />
      <circle cx="58" cy="306" r="12" className="fill-tint-9 stroke-tint-9" fillOpacity="0.55" strokeWidth="3" />
    </>
  )
}

function Chain() {
  const id = useId()
  const lipids = (y: number, dir: number) => Array.from({ length: 41 }, (_, i) => (
    <g key={i}><circle cx={i * 10} cy={y} r="4.2" className="fill-tint-12" fillOpacity="0.55" /><path d={`M${i * 10 - 1.5} ${y + 4 * dir} v${20 * dir} M${i * 10 + 1.5} ${y + 4 * dir} v${20 * dir}`} className="stroke-tint-12" strokeOpacity="0.35" strokeWidth="1.5" /></g>
  ))
  return (
    <>
      <defs><Tip id={`${id}e`} className="fill-tint-6" /><Tip id={`${id}h`} className="fill-tint-7" /></defs>
      <rect width="400" height="140" className="fill-tint-7-soft" />
      <rect y="140" width="400" height="190" className="fill-tint-10-soft" />
      {lipids(144, 1)}{lipids(198, -1)}
      <path d="M26 132 Q46 122 66 132 V206 Q46 236 26 206 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" />
      <path d="M92 178 Q110 168 128 178 V208 Q110 224 92 208 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" />
      <circle cx="146" cy="168" r="12" className="fill-tint-4 stroke-tint-4" fillOpacity="0.7" strokeWidth="3" />
      <path d="M168 134 Q190 122 212 134 V210 Q190 222 168 210 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" />
      <circle cx="226" cy="128" r="12" className="fill-tint-8 stroke-tint-8" fillOpacity="0.75" strokeWidth="3" />
      <path d="M244 134 Q264 124 284 134 V208 Q264 222 244 208 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" />
      <path d="M322 140 H356 V198 H345 V212 H333 V198 H322 Z" className="fill-tint-9-soft stroke-tint-9" strokeWidth="4" />
      <path d="M316 216 C314 206 362 206 362 216 C368 234 362 246 339 248 C316 246 310 234 316 216 Z" className="fill-tint-9-soft stroke-tint-9" strokeWidth="4" />
      <path d="M46 214 V176 C70 160 110 160 134 166 M110 200 C112 182 122 176 134 172 M158 168 H188 C200 164 206 142 214 134 M238 132 C254 136 262 160 264 212" className={`${line} stroke-tint-6`} strokeWidth="4" markerEnd={`url(#${id}e)`} />
      <g className="stroke-tint-7" strokeWidth="3">
        {[36, 180, 256].map((x) => <path key={x} d={`M${x} 192 V104`} strokeDasharray="5 4" markerEnd={`url(#${id}h)`} />)}
        <path d="M339 104 V202" strokeDasharray="5 4" markerEnd={`url(#${id}h)`} />
      </g>
      <g className="fill-ink text-[11px] font-bold" textAnchor="middle">
        <text x="36" y="98">H⁺</text><text x="180" y="98">H⁺</text><text x="256" y="98">H⁺</text><text x="339" y="98">H⁺</text>
        <text x="20" y="238">NADH</text><text x="84" y="232">FADH₂</text><text x="242" y="240">O₂</text><text x="292" y="240">H₂O</text><text x="354" y="300">ADP → ATP</text>
      </g>
      <path d="M252 236 Q266 224 278 236" className={`${line} stroke-tint-10`} strokeWidth="2.5" />
    </>
  )
}

/** A row of carbons, with phosphates on chosen ones. */
function Carbons({ x, y, n, p = [] }: { x: number; y: number; n: number; p?: number[] }) {
  const left = x - ((n - 1) * 13) / 2
  return (
    <g>
      <path d={`M${left} ${y} h${(n - 1) * 13}`} className="stroke-ink" strokeWidth="2" />
      {p.map((i) => (
        <g key={i}>
          <path d={i === 0 ? `M${left} ${y} h-15` : i === n - 1 ? `M${left + i * 13} ${y} h15` : `M${left + i * 13} ${y} v-14`} className="stroke-tint-6" strokeWidth="2.5" />
          <circle cx={i === 0 ? left - 17 : i === n - 1 ? left + i * 13 + 17 : left + i * 13} cy={i === 0 || i === n - 1 ? y : y - 15} r="8" className="fill-tint-6-soft stroke-tint-6" strokeWidth="2.5" />
          <text x={i === 0 ? left - 17 : i === n - 1 ? left + i * 13 + 17 : left + i * 13} y={(i === 0 || i === n - 1 ? y : y - 15) + 3.5} textAnchor="middle" className="fill-ink text-[10px] font-bold">P</text>
        </g>
      ))}
      <Dots at={Array.from({ length: n }, (_, i) => [left + i * 13, y])} r={5.5} className="fill-tint-1" />
    </g>
  )
}

function Glycolysis({ named = false }: { named?: boolean }) {
  const id = useId()
  const steps = [[30, 'Glucose'], [84, 'Glucose 6-phosphate'], [138, 'Fructose 6-phosphate'], [192, 'Fructose 1,6-bisphosphate'], [312, '1,3-Bisphosphoglycerate'], [366, '3-Phosphoglycerate'], [420, '2-Phosphoglycerate'], [474, 'PEP'], [528, 'Pyruvate']] as const
  const side = (y: number, from: string, to: string, gain: boolean) => (
    <g>
      <path d={`M${named ? 196 : 204} ${y - 14} q${named ? -22 : 22} 14 0 28`} className={`${line} ${gain ? 'stroke-tint-5' : 'stroke-tint-7'}`} strokeWidth="2.5" />
      <text x={named ? 178 : 222} y={y + 4} textAnchor={named ? 'end' : 'start'} className={`text-[11px] font-bold ${gain ? 'fill-tint-5' : 'fill-tint-7'}`}>{from} → {to}</text>
    </g>
  )
  return (
    <>
      <defs><Tip id={id} className="fill-ink" /></defs>
      <rect x="1" y="1" width="398" height="236" rx="16" className="fill-tint-7-soft" />
      <rect x="1" y="241" width="398" height="318" rx="16" className="fill-tint-5-soft" />
      <text x="390" y="18" textAnchor="end" className={note}>costs 2 ATP</text>
      <text x="390" y="552" textAnchor="end" className={note}>earns 4 ATP, 2 NADH</text>
      <g className="stroke-ink" strokeWidth="2.5" markerEnd={`url(#${id})`}>
        {[44, 98, 152].map((y) => <path key={y} d={`M200 ${y} v24`} markerEnd={`url(#${id})`} />)}
        <path d="M200 206 V220 C200 232 150 226 144 238" fill="none" markerEnd={`url(#${id})`} />
        <path d="M200 206 V220 C200 232 250 226 256 238" fill="none" markerEnd={`url(#${id})`} />
        <path d="M180 254 H226" markerEnd={`url(#${id})`} markerStart={`url(#${id})`} />
        <path d="M262 268 C260 288 216 282 206 294" fill="none" markerEnd={`url(#${id})`} />
        {[[326, 24], [380, 11], [434, 11], [488, 24]].map(([y, long]) => <path key={y} d={`M200 ${y} v${long}`} markerEnd={`url(#${id})`} />)}
      </g>
      <Carbons x={200} y={30} n={6} /><Carbons x={200} y={84} n={6} p={[5]} /><Carbons x={200} y={138} n={6} p={[5]} /><Carbons x={200} y={192} n={6} p={[0, 5]} />
      <Carbons x={144} y={254} n={3} p={[0]} /><Carbons x={256} y={254} n={3} p={[2]} />
      <Carbons x={200} y={312} n={3} p={[0, 2]} /><Carbons x={200} y={366} n={3} p={[2]} /><Carbons x={200} y={420} n={3} p={[1]} /><Carbons x={200} y={474} n={3} p={[1]} /><Carbons x={200} y={528} n={3} />
      {side(57, 'ATP', 'ADP', false)}{side(165, 'ATP', 'ADP', false)}{side(339, 'ADP', 'ATP', true)}{side(501, 'ADP', 'ATP', true)}
      <text x={named ? 264 : 268} y={named ? 309 : 296} className="fill-tint-5 text-[11px] font-bold">NAD⁺ → NADH</text>
      {named && (
        <g className="fill-ink text-[11px] font-semibold">
          {steps.map(([y, name]) => {
            const words = name.length > 14 && name.includes(' ') ? name.split(' ') : name.length > 18 ? name.split(/(?<=3-)/) : [name]
            return words.map((w, i) => <text key={w} x="10" y={y + 4 + (i - (words.length - 1) / 2) * 13}>{w}</text>)
          })}
          <text x="60" y="258" textAnchor="middle">DHAP</text><text x="312" y="250">Glyceraldehyde</text><text x="312" y="263">3-phosphate</text>
        </g>
      )}
    </>
  )
}

/** Eight stops, evenly round the circle, starting just right of the top. */
const RING: [carbons: number, name: string][] = [[6, 'Citrate'], [6, 'Isocitrate'], [5, 'α-Ketoglutarate'], [4, 'Succinyl-CoA'], [4, 'Succinate'], [4, 'Fumarate'], [4, 'Malate'], [4, 'Oxaloacetate']]
/** What each step gives, written inside the circle: position, text. */
const GAINS: [number, number, string][] = [[270, 216, 'NADH, CO₂'], [224, 250, 'NADH, CO₂'], [200, 284, 'GTP'], [158, 256, 'FADH₂'], [148, 162, 'NADH']]

function Citric({ named = false }: { named?: boolean }) {
  const id = useId()
  const at = (deg: number): [number, number] => [200 + 122 * Math.cos((deg * Math.PI) / 180), 212 + 122 * Math.sin((deg * Math.PI) / 180)]
  return (
    <>
      <defs><marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0 L10 5 L0 10 Z" className="fill-tint-6" /></marker></defs>
      <circle cx="200" cy="212" r="146" className="fill-tint-6-soft" />
      <g className={`${line} stroke-tint-6`} strokeWidth="5">
        {RING.map(([, name], i) => {
          const [a, b] = [at(i * 45 - 58), at(i * 45 - 33)]
          return <path key={name} d={`M${a[0]} ${a[1]} A122 122 0 0 1 ${b[0]} ${b[1]}`} markerEnd={`url(#${id})`} />
        })}
        <path d="M134 40 C160 44 186 56 194 78" />
      </g>
      <Carbons x={118} y={34} n={2} />
      {named && <text x="100" y="38" textAnchor="end" className="fill-ink text-[11px] font-semibold">Acetyl-CoA</text>}
      {RING.map(([n, name], i) => {
        const [x, y] = at(i * 45 - 67.5)
        const w = named ? name.length * 6 + 12 : n * 11 + 10
        return (
          <g key={name}>
            <rect x={x - w / 2} y={y - 11} width={w} height="22" rx="11" className="fill-surface stroke-tint-1" strokeWidth="2.5" />
            {named ? <text x={x} y={y + 4} textAnchor="middle" className="fill-ink text-[11px] font-semibold">{name}</text> : <Dots at={Array.from({ length: n }, (_, k) => [x + (k - (n - 1) / 2) * 11, y])} r={4.4} className="fill-tint-1" />}
          </g>
        )
      })}
      {GAINS.map(([x, y, what], i) => <text key={i} x={x} y={y} textAnchor="middle" className="fill-tint-5 text-[11px] font-bold">{what}</text>)}
    </>
  )
}

export const ART: Record<string, () => ReactNode> = {
  neuron: () => <Neuron />,
  brain: () => <Brain />,
  eye: () => <Eye />,
  ear: () => <Ear />,
  heart: () => <Heart />,
  nephron: () => <Nephron />,
  digestive: () => <Digestive />,
  sarcomere: () => <Sarcomere />,
  cell: () => <Cell />,
  fork: () => <Fork />,
  chain: () => <Chain />,
  glycolysis: () => <Glycolysis />,
  'glycolysis-enzymes': () => <Glycolysis named />,
  citric: () => <Citric />,
  'citric-enzymes': () => <Citric named />,
}
