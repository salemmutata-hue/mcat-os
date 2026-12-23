/**
 * Reads a small part of SMILES (a way to write molecules as text) and lays
 * the molecule out as a skeletal drawing. Supported: single, = and # bonds,
 * branches, rings (also two that share an edge) and labels in brackets such
 * as [O-], [NH3+], [R'], [SCoA] or [OPO₃²⁻]. Double bonds in rings are written out.
 */
export interface Atom {
  /** Element or group shown, without its hydrogens. Carbon is '' and drawn as a corner. */
  label: string
  /** Hydrogens written next to the label. */
  h: number
  charge: '' | '+' | '−'
  x: number
  y: number
}
export interface Bond {
  a: number
  b: number
  order: 1 | 2 | 3
  /** The middle of the ring it belongs to, so a double bond can sit inside. */
  center?: [number, number]
}
export interface Molecule {
  atoms: Atom[]
  bonds: Bond[]
}

const VALENCE: Record<string, number> = { C: 4, N: 3, O: 2, S: 2, P: 5, F: 1, Cl: 1, Br: 1, I: 1 }
const TOKEN = /\[[^\]]+\]|Cl|Br|[CNOSPFI]|[=#()]|\d/g
const RAD = Math.PI / 180

export function parseSmiles(text: string): Molecule {
  const tokens = text.match(TOKEN) ?? []
  if (tokens.join('') !== text) throw new Error(`Can't read this molecule: ${text}`)
  const names: { label: string; h: number | null; charge: Atom['charge'] }[] = []
  const bonds: Bond[] = []
  const stack: number[] = []
  const open: Record<string, { atom: number; order: Bond['order'] }> = {}
  let prev = -1
  let order: Bond['order'] = 1
  for (const t of tokens) {
    if (t === '(') stack.push(prev)
    else if (t === ')') prev = stack.pop()!
    else if (t === '=') order = 2
    else if (t === '#') order = 3
    else if (/^\d$/.test(t)) {
      if (open[t]) {
        bonds.push({ a: open[t].atom, b: prev, order: Math.max(order, open[t].order) as Bond['order'] })
        delete open[t]
      } else open[t] = { atom: prev, order }
      order = 1
    } else {
      const m = t.startsWith('[') ? /^\[(SCoA|OPO₃²⁻|[A-Z][a-z]?['′″]*)(?:H(\d?))?([+-])?\]$/.exec(t) : null
      if (t.startsWith('[') && !m) throw new Error(`Can't read ${t}`)
      names.push(m ? { label: m[1], h: m[2] === undefined ? 0 : Number(m[2] || 1), charge: m[3] === '+' ? '+' : m[3] === '-' ? '−' : '' } : { label: t, h: null, charge: '' })
      const at = names.length - 1
      if (prev >= 0) bonds.push({ a: prev, b: at, order })
      order = 1
      prev = at
    }
  }
  if (Object.keys(open).length || stack.length) throw new Error(`Unfinished ring or branch: ${text}`)
  const used = names.map((_, i) => bonds.reduce((n, b) => n + (b.a === i || b.b === i ? b.order : 0), 0))
  const atoms = names.map((n, i) => ({ label: n.label === 'C' && names.length > 1 ? '' : n.label, h: n.h ?? Math.max(0, (VALENCE[n.label] ?? 0) - used[i]), charge: n.charge, x: 0, y: 0 }))
  for (const a of atoms) if (!a.label) a.h = 0
  const mol = { atoms, bonds }
  layout(mol, 1)
  // A big ring system can land on its own chain; mirrored it points away.
  if (crowded(mol)) {
    for (const b of bonds) delete b.center
    layout(mol, -1)
  }
  return mol
}

const crowded = ({ atoms, bonds }: Molecule) =>
  atoms.some((a, i) => atoms.some((b, j) => j < i && Math.hypot(a.x - b.x, a.y - b.y) < 1.2 && !bonds.some((x) => (x.a === i && x.b === j) || (x.a === j && x.b === i))))

/** The shortest ring through each bond that closes one. */
function findRings(n: number, bonds: Bond[]): number[][] {
  const rings: number[][] = []
  const seen = new Set<string>()
  for (const skip of bonds) {
    const from: number[] = Array(n).fill(-1)
    const queue = [skip.a]
    from[skip.a] = skip.a
    while (queue.length && from[skip.b] < 0) {
      const u = queue.shift()!
      for (const b of bonds) {
        if (b === skip || (b.a !== u && b.b !== u)) continue
        const v = b.a === u ? b.b : b.a
        if (from[v] < 0) {
          from[v] = u
          queue.push(v)
        }
      }
    }
    if (from[skip.b] < 0) continue
    const ring = [skip.b]
    while (ring[ring.length - 1] !== skip.a) ring.push(from[ring[ring.length - 1]])
    const key = [...ring].sort((a, b) => a - b).join()
    if (!seen.has(key)) rings.push(ring)
    seen.add(key)
  }
  return rings
}

function layout({ atoms, bonds }: Molecule, mirror: 1 | -1) {
  const near = atoms.map((_, i) => bonds.filter((b) => b.a === i || b.b === i).map((b) => ({ to: b.a === i ? b.b : b.a, order: b.order })))
  const rings = findRings(atoms.length, bonds)
  const placed = new Set<number>()
  const ringDone = new Set<number[]>()
  const put = (i: number, x: number, y: number) => {
    atoms[i].x = x
    atoms[i].y = y
    placed.add(i)
  }

  /** Puts a ring down around (cx, cy), from its atom number `offset`, which sits at angle `start`. */
  function placeRing(ring: number[], cx: number, cy: number, start: number, step: number, offset: number) {
    const r = 0.5 / Math.sin(Math.PI / ring.length)
    ring.forEach((_, k) => {
      const i = ring[(offset + k) % ring.length]
      if (!placed.has(i)) put(i, cx + r * Math.cos((start + k * step) * RAD), cy + r * Math.sin((start + k * step) * RAD))
    })
    for (const b of bonds) if (!b.center && ring.includes(b.a) && ring.includes(b.b)) b.center = [cx, cy]
    ringDone.add(ring)
  }

  function ringSystem(first: number, deg: number) {
    const ring = rings.find((r) => r.includes(first))!
    const r = 0.5 / Math.sin(Math.PI / ring.length)
    const centers = new Map<number, [number, number][]>()
    const note = (rg: number[], c: [number, number]) => rg.forEach((i) => centers.set(i, [...(centers.get(i) ?? []), c]))
    const c: [number, number] = [atoms[first].x + r * Math.cos(deg * RAD), atoms[first].y + r * Math.sin(deg * RAD)]
    placeRing(ring, c[0], c[1], deg + 180, (mirror * 360) / ring.length, ring.indexOf(first))
    note(ring, c)
    for (let next = fused(); next; next = fused()) {
      const at = next.findIndex((i, k) => placed.has(i) && placed.has(next![(k + 1) % next!.length]))
      const [p, q] = [atoms[next[at]], atoms[next[(at + 1) % next.length]]]
      const old = centers.get(next[at])![0]
      const mid = [(p.x + q.x) / 2, (p.y + q.y) / 2]
      const away = Math.atan2(mid[1] - old[1], mid[0] - old[0])
      const inner = 0.5 / Math.tan(Math.PI / next.length)
      const c2: [number, number] = [mid[0] + inner * Math.cos(away), mid[1] + inner * Math.sin(away)]
      const a0 = Math.atan2(p.y - c2[1], p.x - c2[0]) / RAD
      const turn = Math.sin((Math.atan2(q.y - c2[1], q.x - c2[0]) / RAD - a0) * RAD) > 0 ? 1 : -1
      placeRing(next, c2[0], c2[1], a0, (turn * 360) / next.length, at)
      note(next, c2)
    }
    for (const [i, cs] of centers) {
      const out = Math.atan2(atoms[i].y - cs.reduce((s, x) => s + x[1], 0) / cs.length, atoms[i].x - cs.reduce((s, x) => s + x[0], 0) / cs.length) / RAD
      const kids = near[i].filter((e) => !placed.has(e.to))
      // Two groups on one ring atom lean the same way, away from a methyl on the next atom.
      kids.forEach((e, k) => grow(i, e.to, kids.length === 1 ? out : out + (k ? 12 : -62), 1))
    }
  }
  const fused = () => rings.find((r) => !ringDone.has(r) && r.filter((i) => placed.has(i)).length >= 2)

  /** Adds atom `i` one bond away from `from`, then everything behind it. */
  function grow(from: number, i: number, deg: number, turn: number) {
    put(i, atoms[from].x + Math.cos(deg * RAD), atoms[from].y + Math.sin(deg * RAD))
    if (rings.some((r) => r.includes(i))) return ringSystem(i, deg)
    const kids = near[i].filter((e) => !placed.has(e.to))
    const straight = near[i].some((e) => e.order === 3) || near[i].filter((e) => e.order === 2).length === 2
    // The last neighbour written is the main chain, so it carries on the zigzag.
    const main = kids.pop()
    if (!main) return
    if (straight) return grow(i, main.to, deg, turn)
    if (kids.length >= 2) {
      grow(i, main.to, deg, turn)
      kids.forEach((e, k) => grow(i, e.to, deg + (k ? -90 : 90), k ? 1 : -1))
      return
    }
    grow(i, main.to, deg + 60 * turn, -turn)
    if (kids[0]) grow(i, kids[0].to, deg - 60 * turn, turn)
  }

  put(0, 0, 0)
  if (rings.some((r) => r.includes(0))) return ringSystem(0, 0)
  const kids = [...near[0]].reverse()
  const spread = kids.length === 4 ? [0, 90, 180, 270] : kids.length === 1 ? [-30] : [-30, 210, 90]
  kids.forEach((e, k) => grow(0, e.to, spread[k], k === (kids.length === 4 ? 2 : 1) ? -1 : 1))
}
