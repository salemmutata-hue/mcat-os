import { n3 } from '../format'
import type { Problem, Skill } from '../types'
import { apart, ask, first } from './build'

/** 4B: fluids and gases. Original problems with g = 10 m/s² and R = 0.08 L·atm/(mol·K). */

function deep(p: { text: string; rho: number; h: number }): Problem {
  const extra = p.rho * 10 * p.h
  const P = 1e5 + extra
  return {
    text: `${p.text} (g = 10 m/s², air pressure 100,000 Pa.)`,
    have: `${n3(p.h)} m deep, ${n3(p.rho)} kg/m³`,
    steps: [
      { title: 'Pressure from the liquid', op: 'ρ × g × h', gives: `${n3(extra)} Pa`, work: `${n3(p.rho)} × 10 × ${n3(p.h)} = **${n3(extra)} Pa**`, why: 'You carry the column of liquid above you. Its width doesn’t matter, only its height.', ask: ask('How much pressure does the liquid add, in Pa?', extra, 'Pa', [{ value: p.rho * p.h, say: 'g is missing: ρ × g × h.' }], { show: n3(extra) }) },
      { title: 'Add the air on top', op: '+ 100,000 Pa', gives: `${n3(P)} Pa`, work: `100,000 + ${n3(extra)} = **${n3(P)} Pa**`, why: 'The air presses on the surface, and the liquid passes that on. “Gauge pressure” leaves the air out, “absolute” keeps it in.' },
    ],
    answer: ask('What is the absolute pressure, in Pa?', P, 'Pa', [{ value: extra, say: 'That is the gauge pressure. For the absolute pressure, add the air.' }, { value: 1e5 + p.rho * p.h, say: 'g is missing: ρ × g × h.' }], { show: n3(P), tol: 0.02 }),
    sense: 'In water, every 10 m adds about one more atmosphere.',
  }
}

function weigh(p: { text: string; air: number; water: number }): Problem {
  const F = p.air - p.water
  const V = F / 10000
  const m = p.air / 10
  const rho = m / V
  return {
    text: `${p.text} It weighs ${p.air} N in air and seems to weigh ${p.water} N when it hangs under water. What is its density? (g = 10 m/s², water 1,000 kg/m³.)`,
    have: `${p.air} N in air, ${p.water} N in water`,
    steps: [
      { title: 'Find the buoyant force', op: 'air − water', gives: `lifted by ${F} N`, work: `${p.air} − ${p.water} = **${F} N**`, why: 'The water carries part of the weight. The scale misses exactly that part.', ask: ask('How large is the buoyant force, in N?', F, 'N') },
      { title: 'Find its volume', op: '÷ (1,000 × 10)', gives: `${n3(V)} m³`, work: `F = ρ(water) × V × g, so V = ${F} ÷ 10,000 = **${n3(V)} m³**`, why: 'Archimedes: the push equals the weight of the water it moved aside. Use the density of the water here, not of the object.', ask: ask('What is its volume, in m³?', V, 'm³') },
      { title: 'Mass over volume', op: 'm ÷ V', gives: `${n3(rho)} kg/m³`, work: `m = ${p.air} ÷ 10 = ${n3(m)} kg, and ${n3(m)} ÷ ${n3(V)} = **${n3(rho)} kg/m³**`, why: 'The mass comes from its real weight, the one in air.' },
    ],
    answer: ask('What is its density, in kg/m³?', rho, 'kg/m³', [{ value: p.water / 10 / V, say: 'Use the weight in air for the mass. Mass doesn’t change under water.' }, { value: p.air / V, say: 'That is weight ÷ volume. Divide the weight by g first.' }], { show: n3(rho) }),
    sense: 'It sinks, so it must be denser than water. Shortcut: weight in air ÷ weight lost gives how many times denser.',
  }
}

function pipe(p: { text: string; d1: number; d2: number; v: number; what: string }): Problem {
  const r = p.d1 / p.d2
  const v = p.v * r * r
  return {
    text: p.text,
    have: `${p.d1} cm → ${p.d2} cm, ${p.v} m/s`,
    steps: [
      { title: 'Compare the diameters', op: `${p.d1} ÷ ${p.d2}`, gives: `ratio ${n3(r)}`, work: `${p.d1} ÷ ${p.d2} = **${n3(r)}**`, why: 'Only the ratio matters, so cm can stay.', ask: ask('What is the first diameter ÷ the second?', r) },
      { title: 'Square it for the areas', op: 'squared', gives: `areas ${n3(r * r)} to 1`, work: `${n3(r)}² = **${n3(r * r)}**`, why: 'An area grows with the square of the diameter: half as wide has a quarter of the area.', ask: ask('What is the first area ÷ the second?', r * r, '', [{ value: r, say: 'That is the ratio of the diameters. Areas go with the square.' }, { value: 2 * r, say: 'Square it, don’t double it.' }]) },
      { title: 'Multiply the speed', op: `× ${n3(r * r)}`, gives: `${n3(v)} m/s`, work: `A₁v₁ = A₂v₂, so v₂ = ${p.v} × ${n3(r * r)} = **${n3(v)} m/s**`, why: 'The same volume has to pass every second. Less room means more speed.' },
    ],
    answer: ask(`How fast is ${p.what} there, in m/s?`, v, 'm/s', [{ value: p.v * r, say: 'You used the diameters. The areas go with their square.' }, { value: p.v / (r * r), say: 'It went the wrong way. Narrow is fast, wide is slow.' }]),
    sense: r > 1 ? 'It gets narrower, so it must get faster.' : 'It gets wider, so it must get slower.',
  }
}

function squeeze(p: { text: string; v: number; k: number }): Problem {
  const v2 = p.v * p.k
  const diff = v2 ** 2 - p.v ** 2
  const dP = 500 * diff
  return {
    text: `${p.text} How much lower is the pressure there? (Level pipe, 1,000 kg/m³.)`,
    have: `${p.v} m/s, area ÷ ${p.k}`,
    steps: [
      { title: 'Find the new speed', op: `× ${p.k}`, gives: `${n3(v2)} m/s`, work: `Area ÷ ${p.k} means speed × ${p.k}: **${n3(v2)} m/s**`, why: 'Continuity comes first: A × v stays the same.', ask: ask('How fast does it flow in the narrow part, in m/s?', v2, 'm/s', [{ value: p.v / p.k, say: 'Narrow means faster, so multiply.' }]) },
      { title: 'Subtract the squares', op: 'v₂² − v₁²', gives: `difference ${n3(diff)}`, work: `${n3(v2)}² − ${p.v}² = **${n3(diff)}**`, why: 'Square each speed on its own, then subtract.', ask: ask('What is v₂² − v₁²?', diff, '', [{ value: (v2 - p.v) ** 2, say: 'Square first, then subtract.' }]) },
      { title: 'Times half the density', op: '× ½ρ', gives: `${n3(dP)} Pa lower`, work: `½ × 1,000 × ${n3(diff)} = **${n3(dP)} Pa**`, why: 'Bernoulli: at the same height, what the liquid gains in speed it pays for with pressure.' },
    ],
    answer: ask('By how much does the pressure fall, in Pa?', dP, 'Pa', [{ value: 2 * dP, say: 'The ½ in ½ρv² is missing.' }, { value: 500 * (v2 - p.v) ** 2, say: 'Square each speed first, then subtract.' }, { value: 500 * v2 ** 2, say: 'It was already moving before. Subtract the first speed squared.' }], { show: n3(dP) }),
    sense: 'Fast means low pressure. If you got a rise, the two places are swapped.',
  }
}

function ideal(p: { g: number; f: string; M: number; C: number; P: number }): Problem {
  const n = p.g / p.M
  const T = p.C + 273
  const V = (n * 0.08 * T) / p.P
  return {
    text: `What volume does ${p.g} g of ${p.f} (${p.M} g/mol) fill at ${p.C} °C and ${p.P} atm? (R = 0.08 L·atm/(mol·K).)`,
    have: `${p.g} g, ${p.C} °C, ${p.P} atm`,
    steps: [
      { title: 'Grams to moles', op: `÷ ${p.M} g/mol`, gives: `${n3(n)} mol`, work: `${p.g} ÷ ${p.M} = **${n3(n)} mol**`, why: 'A gas law counts particles, not grams.', ask: ask(`How many moles of ${p.f}?`, n, 'mol', [{ value: p.M / p.g, say: 'It is upside down. Grams go on top.' }]) },
      { title: '°C to kelvin', op: '+ 273', gives: `${n3(T)} K`, work: `${p.C} + 273 = **${n3(T)} K**`, why: 'Gas laws need a scale that starts at zero motion.', ask: ask('What is the temperature in kelvin?', T, 'K', [], { tol: 0.01 }) },
      { title: 'Solve PV = nRT', op: 'nRT ÷ P', gives: `${n3(V)} L`, work: `$$V = \\frac{${n3(n)} \\times 0.08 \\times ${T}}{${p.P}} = ${n3(V)}\\ \\text{L}$$`, why: 'Get V alone first, then put the numbers in.' },
    ],
    answer: ask('What is the volume, in liters?', V, 'L', [{ value: (n * 0.08 * p.C) / p.P, say: 'You used °C. Add 273 first.' }, { value: V * p.P, say: 'Divide by the pressure.' }, { value: V * p.P ** 2, say: 'You multiplied by the pressure. More pressure means less volume.' }, { value: (p.g * 0.08 * T) / p.P, say: 'n is in moles, not grams.' }]),
    sense: 'One mole fills about 24 L at room temperature and 1 atm. More pressure makes that smaller.',
  }
}

function change(p: { text: string; V: number; P1: number; P2: number; C1: number; C2: number }): Problem {
  const T1 = p.C1 + 273
  const T2 = p.C2 + 273
  const a = p.V * (p.P1 / p.P2)
  const V = (a * T2) / T1
  return {
    text: p.text,
    have: `${p.V} L, ${p.P1} → ${p.P2} atm`,
    steps: [
      { title: 'Both to kelvin', op: '+ 273', gives: `${T1} → ${T2} K`, work: `${n3(p.C1)} °C = **${T1} K** and ${n3(p.C2)} °C = **${T2} K**`, why: 'Twice the °C is not twice as hot. Twice the kelvin is.', ask: ask('What is the second temperature in kelvin?', T2, 'K', [], { tol: 0.01 }) },
      { title: 'Let the pressure act', op: `× ${p.P1}/${p.P2}`, gives: `${n3(a)} L`, work: `${p.V} × ${p.P1}/${p.P2} = **${n3(a)} L**`, why: 'More pressure means less volume. So choose the fraction that moves it the right way.', ask: ask('What would the volume be if only the pressure changed, in L?', a, 'L', [{ value: (p.V * p.P2) / p.P1, say: 'The fraction is upside down. More pressure means less volume.' }]) },
      { title: 'Let the temperature act', op: `× ${T2}/${T1}`, gives: `${n3(V)} L`, work: `${n3(a)} × ${T2}/${T1} = **${n3(V)} L**`, why: 'Hotter means more volume. Again, the fraction must fit.' },
    ],
    answer: ask('What is the new volume, in liters?', V, 'L', apart(V, [...(p.C1 * p.C2 > 0 ? [{ value: (a * p.C2) / p.C1, say: 'You used °C. Change both to kelvin.' }] : []), { value: (p.V * p.P2 * T2) / (p.P1 * T1), say: 'The pressure fraction is upside down.' }, { value: (a * T1) / T2, say: 'The temperature fraction is upside down. Hotter means more volume.' }, { value: a, say: 'The temperature changes too.' }])),
    sense: 'Before you calculate, say for each change whether the gas grows or shrinks.',
  }
}

type Gas = [g: number, f: string, M: number]
function share(p: { a: Gas; b: Gas; P: number }): Problem {
  const [na, nb] = [p.a[0] / p.a[2], p.b[0] / p.b[2]]
  const x = na / (na + nb)
  const v = x * p.P
  return {
    text: `A tank at ${p.P} atm holds ${p.a[0]} g of ${p.a[1]} (${p.a[2]} g/mol) and ${p.b[0]} g of ${p.b[1]} (${p.b[2]} g/mol). What is the partial pressure of ${p.a[1]}?`,
    have: `${p.a[0]} g ${p.a[1]}, ${p.b[0]} g ${p.b[1]}, ${p.P} atm`,
    steps: [
      { title: 'Both to moles', op: '÷ molar masses', gives: `${n3(na)} and ${n3(nb)} mol`, work: `${p.a[1]}: ${p.a[0]} ÷ ${p.a[2]} = **${n3(na)} mol**. ${p.b[1]}: ${p.b[0]} ÷ ${p.b[2]} = **${n3(nb)} mol**`, why: 'Pressure counts hits, and every particle hits, heavy or light. So count particles.', ask: ask(`How many moles of ${p.b[1]}?`, nb, 'mol') },
      { title: 'Find its share', op: '÷ all moles', gives: `share ${n3(x)}`, work: `${n3(na)} ÷ ${n3(na + nb)} = **${n3(x)}**`, why: 'This is the mole fraction: its particles out of all particles.', ask: ask(`What is the mole fraction of ${p.a[1]}?`, x, '', [{ value: na / nb, say: 'Divide by all the moles, not only by the other gas.' }]) },
      { title: 'Take that share of the pressure', op: `× ${p.P} atm`, gives: `${n3(v)} atm`, work: `${n3(x)} × ${p.P} = **${n3(v)} atm**`, why: 'Dalton: each gas pushes as if it were alone, and the pushes add up.' },
    ],
    answer: ask(`What is the partial pressure of ${p.a[1]}, in atm?`, v, 'atm', [{ value: (p.a[0] / (p.a[0] + p.b[0])) * p.P, say: 'You took the share by mass. Change grams to moles first.' }, { value: p.P - v, say: `That is the pressure of ${p.b[1]}.` }, { value: (na / nb) * p.P, say: 'Divide by all the moles, not only by the other gas.' }]),
    sense: `Both partial pressures must add up to ${p.P} atm.`,
  }
}

export const FLUIDS: Skill[] = [
  {
    id: 'depth-pressure', code: '4B.1', lesson: '4B.1-1', title: 'Pressure under water', emoji: '🤿',
    spot: 'You get a depth and a density.',
    first: first(['Find ρgh, the pressure of the liquid', 'Then add the air on top if the absolute pressure is wanted.'], ['Find the volume of the liquid', 'The amount of liquid doesn’t matter, only the depth.'], ['Multiply the depth by the air pressure', 'The two pressures are added.'], ['Find the buoyant force', 'That is a force on an object. The question is about pressure.']),
    problems: [
      deep({ text: 'What is the absolute pressure 10 m under water (1,000 kg/m³)?', rho: 1000, h: 10 }),
      deep({ text: 'A diver is 25 m under water (1,000 kg/m³). What is the absolute pressure?', rho: 1000, h: 25 }),
      deep({ text: 'What is the absolute pressure 5 m deep in a tank of ethanol (800 kg/m³)?', rho: 800, h: 5 }),
      deep({ text: 'What is the absolute pressure 0.5 m deep in mercury (13,600 kg/m³)?', rho: 13600, h: 0.5 }),
      deep({ text: 'What is the absolute pressure at the bottom of a 2 m deep pool (1,000 kg/m³)?', rho: 1000, h: 2 }),
    ],
  },
  {
    id: 'buoyancy-density', code: '4B.1', lesson: '4B.1-2', title: 'Weigh it under water', emoji: '👑',
    spot: 'You get a weight in air and a smaller one in water.',
    first: first(['Subtract the two weights', 'The difference is the buoyant force, and it gives the volume.'], ['Divide the weight by 1,000', 'That is the density of water. You don’t know the volume yet.'], ['Add the two weights', 'The water lifts, so the difference is what counts.'], ['Find the pressure at that depth', 'No depth is given, and you don’t need one.']),
    problems: [
      weigh({ text: 'A stone hangs on a scale.', air: 30, water: 20 }),
      weigh({ text: 'A lump of metal hangs on a scale.', air: 54, water: 34 }),
      weigh({ text: 'A tool hangs on a scale.', air: 78, water: 68 }),
      weigh({ text: 'A crown hangs on a scale.', air: 84, water: 74 }),
      weigh({ text: 'A brick hangs on a scale.', air: 12, water: 6 }),
    ],
  },
  {
    id: 'narrow-pipe', code: '4B.1', lesson: '4B.1-3', title: 'Flow through a narrow part', emoji: '🚿',
    spot: 'A pipe or vessel changes its width, and you get a speed.',
    first: first(['Compare the areas', 'Area × speed stays the same everywhere.'], ['Keep the speed the same', 'The flow is the same. The speed changes with the width.'], ['Compare the lengths', 'The length doesn’t change how fast it flows here.'], ['Find the pressure', 'You can’t yet, and you don’t need it for the speed.']),
    problems: [
      pipe({ text: 'Water flows at 0.5 m/s through a hose 4 cm wide. It narrows to 2 cm. How fast does the water flow there?', d1: 4, d2: 2, v: 0.5, what: 'the water' }),
      pipe({ text: 'Water flows at 0.2 m/s in a pipe 6 cm across. The pipe narrows to 2 cm. How fast does it flow there?', d1: 6, d2: 2, v: 0.2, what: 'the water' }),
      pipe({ text: 'A garden hose 2 cm wide carries water at 1.5 m/s. How fast does it leave a nozzle 1 cm wide?', d1: 2, d2: 1, v: 1.5, what: 'the water' }),
      pipe({ text: 'Blood flows at 0.8 m/s in a vessel 1 cm wide. At a bulge the vessel is 2 cm wide. How fast does the blood flow there?', d1: 1, d2: 2, v: 0.8, what: 'the blood' }),
      pipe({ text: 'Blood flows at 0.3 m/s in an artery 3 cm wide. Plaque narrows it to 1 cm. How fast does the blood flow there?', d1: 3, d2: 1, v: 0.3, what: 'the blood' }),
    ],
  },
  {
    id: 'bernoulli-drop', code: '4B.1', lesson: '4B.1-4', title: 'Speed costs pressure', emoji: '🌬️',
    spot: 'A level pipe narrows, and you must compare pressures.',
    first: first(['Find the speed in the narrow part', 'Continuity gives the speed, and Bernoulli turns it into pressure.'], ['Use ρgh', 'The pipe is level, so there is no difference in height.'], ['Assume the pressure rises in the narrow part', 'It is the other way round: faster flow has lower pressure.'], ['Divide the pressure by the area', 'You have no force here.']),
    problems: [
      squeeze({ text: 'Water flows at 1 m/s. Then the area shrinks to a third.', v: 1, k: 3 }),
      squeeze({ text: 'Water flows at 2 m/s. Then the area shrinks to a half.', v: 2, k: 2 }),
      squeeze({ text: 'Water flows at 1 m/s. Then the area shrinks to a fifth.', v: 1, k: 5 }),
      squeeze({ text: 'Water flows at 0.5 m/s. Then the area shrinks to a third.', v: 0.5, k: 3 }),
      squeeze({ text: 'Water flows at 1 m/s. Then the area shrinks to a half.', v: 1, k: 2 }),
    ],
  },
  {
    id: 'ideal-gas', code: '4B.3', lesson: '4B.3-2', title: 'Volume of a gas from grams', emoji: '🎈',
    spot: 'You get grams, a temperature and a pressure.',
    first: first(['Change grams to moles and °C to kelvin', 'With those two done, PV = nRT is one line.'], ['Put the grams into PV = nRT', 'n is a number of moles.'], ['Use 22.4 L for each mole', 'That is only true at 0 °C and 1 atm.'], ['Compare it with a second state', 'There is only one state here, so use PV = nRT.']),
    problems: [ideal({ g: 8, f: 'O₂', M: 32, C: 27, P: 2 }), ideal({ g: 4, f: 'He', M: 4, C: 127, P: 4 }), ideal({ g: 22, f: 'CO₂', M: 44, C: 27, P: 1 }), ideal({ g: 14, f: 'N₂', M: 28, C: 227, P: 5 }), ideal({ g: 20, f: 'Ne', M: 20, C: 27, P: 3 })],
  },
  {
    id: 'gas-change', code: '4B.3', lesson: '4B.3-2', title: 'A gas before and after', emoji: '🔄',
    spot: 'The same gas at two pressures and two temperatures.',
    first: first(['Change both temperatures to kelvin', 'Then multiply the volume by one fraction for each change.'], ['Find the moles', 'No gas gets in or out, so n drops out.'], ['Divide the two temperatures in °C', 'Ratios only make sense in kelvin.'], ['Look up R', 'You compare the same gas with itself, so R drops out.']),
    problems: [
      change({ text: 'A gas fills 6 L at 27 °C and 1 atm. What is its volume at 127 °C and 2 atm?', V: 6, P1: 1, P2: 2, C1: 27, C2: 127 }),
      change({ text: 'A gas fills 3 L at 27 °C and 2 atm. What is its volume at 227 °C and 1 atm?', V: 3, P1: 2, P2: 1, C1: 27, C2: 227 }),
      change({ text: 'A gas fills 4 L at 127 °C and 2 atm. What is its volume at 27 °C and 1 atm?', V: 4, P1: 2, P2: 1, C1: 127, C2: 27 }),
      change({ text: 'A weather balloon holds 9 L at 27 °C and 3 atm. What is its volume high up, at −73 °C and 1 atm?', V: 9, P1: 3, P2: 1, C1: 27, C2: -73 }),
      change({ text: 'A gas fills 8 L at 27 °C and 1 atm. What is its volume at 327 °C and 4 atm?', V: 8, P1: 1, P2: 4, C1: 27, C2: 327 }),
    ],
  },
  {
    id: 'partial-pressure', code: '4B.3', lesson: '4B.3-4', title: 'Partial pressure in a mix', emoji: '🫁',
    spot: 'Two gases share a tank, and you get their grams.',
    first: first(['Change both to moles', 'The pressure is shared by the number of particles.'], ['Split the pressure in half', 'Only with equal numbers of particles.'], ['Split the pressure by grams', 'A heavy molecule counts just as much as a light one.'], ['Find the volume of the tank', 'You don’t need it. The share is enough.']),
    problems: [share({ a: [32, 'O₂', 32], b: [8, 'He', 4], P: 3 }), share({ a: [96, 'O₂', 32], b: [28, 'N₂', 28], P: 8 }), share({ a: [44, 'CO₂', 44], b: [16, 'He', 4], P: 2 }), share({ a: [14, 'N₂', 28], b: [6, 'He', 4], P: 4 }), share({ a: [20, 'Ne', 20], b: [4, 'H₂', 2], P: 6 })],
  },
]
