import { n3 } from '../format'
import type { Problem, Skill } from '../types'
import { ask, first } from './build'

/** 4A: motion, forces, balance, energy and waves. Original problems with g = 10 m/s². */

const G = '(g = 10 m/s².)'
/** Rounded the way people do it on paper. */
const TRIG: Record<number, [sin: number, cos: number]> = { 30: [0.5, 0.87], 37: [0.6, 0.8], 53: [0.8, 0.6] }

function table(p: { text: string; v: number; h: number }): Problem {
  const t = Math.sqrt(p.h / 5)
  const d = p.v * t
  return {
    text: `${p.text} ${G}`,
    have: `${p.v} m/s sideways, ${n3(p.h)} m up`,
    steps: [
      { title: 'Separate the two motions', op: 'split', gives: 'down sets the time', work: `**Down:** starts at 0 and falls ${n3(p.h)} m. **Sideways:** steady ${p.v} m/s.`, why: 'Gravity only pulls down. The sideways speed neither helps nor slows the fall.', ask: { kind: 'pick', q: 'What decides how long it is in the air?', options: ['Only the height', 'Only the sideways speed', 'Both of them'], why: ['It falls exactly as if it had been dropped.', 'Sideways and down know nothing of each other.', 'The sideways speed decides how far, not how long.'] } },
      { title: 'Get the time from the fall', op: '√(2h ÷ g)', gives: `t = ${n3(t)} s`, work: `h = ½gt², so t² = 2 × ${n3(p.h)} ÷ 10 = ${n3((2 * p.h) / 10)} and t = **${n3(t)} s**`, why: 'It starts with no downward speed, so only ½gt² is left.', ask: ask('How long does it fall, in seconds?', t, 's', [{ value: t * t, say: 'That is t². Take the square root.' }, { value: p.h / p.v, say: 'You divided the height by the sideways speed. The two don’t mix.' }, { value: Math.sqrt(p.h / 10), say: 'The ½ got lost: h = ½gt².' }]) },
      { title: 'Use the time sideways', op: `× ${p.v} m/s`, gives: `${n3(d)} m`, work: `${p.v} m/s × ${n3(t)} s = **${n3(d)} m**`, why: 'Sideways there is no force, so it is just speed × time.' },
    ],
    answer: ask('How far away does it land, in meters?', d, 'm', [{ value: p.v * t * t, say: 'You used t² as the time. Take the square root first.' }, { value: p.v * Math.sqrt(p.h / 10), say: 'The ½ got lost in the fall: h = ½gt².' }]),
    sense: `Falling heights to know by heart: 5 m in 1 s, 20 m in 2 s, 45 m in 3 s, 80 m in 4 s. ${n3(p.h)} m in ${n3(t)} s fits.`,
  }
}

function lob(p: { text: string; v: number; deg: 30 | 37 | 53 }): Problem {
  const [s, c] = TRIG[p.deg]
  const up = p.v * s
  const side = p.v * c
  const t = up / 5
  const d = side * t
  return {
    text: `${p.text} (g = 10 m/s², sin ${p.deg}° = ${s}, cos ${p.deg}° = ${c}.)`,
    have: `${p.v} m/s at ${p.deg}°`,
    steps: [
      { title: 'Split the speed', op: '× sin, × cos', gives: `up ${n3(up)}, sideways ${n3(side)} m/s`, work: `Up: ${p.v} × ${s} = **${n3(up)} m/s**. Sideways: ${p.v} × ${c} = **${n3(side)} m/s**`, why: 'The angle is measured from the ground, so sine is the part that goes up.', ask: ask('How fast does it go up at the start, in m/s?', up, 'm/s', [{ value: side, say: 'That is the sideways part. Up is v × sin θ.' }]) },
      { title: 'Get the time from the up part', op: '÷ g, × 2', gives: `t = ${n3(t)} s`, work: `Up takes ${n3(up)} ÷ 10 = ${n3(up / 10)} s. Down takes as long again: **${n3(t)} s**`, why: 'Gravity takes 10 m/s away every second. At the top the upward part is zero.', ask: ask('How long is it in the air, in seconds?', t, 's', [{ value: t / 2, say: 'That is only the way up. It also has to come down.' }, { value: p.v / 5, say: 'You used the whole speed. Only the upward part fights gravity.' }]) },
      { title: 'Use the time sideways', op: `× ${n3(side)} m/s`, gives: `${n3(d)} m`, work: `${n3(side)} × ${n3(t)} = **${n3(d)} m**`, why: 'The sideways part stays the same during the whole flight.' },
    ],
    answer: ask('How far does it fly, in meters?', d, 'm', [{ value: d / 2, say: 'You used only the time to the top. Double it.' }, { value: p.v * t, say: 'You used the whole speed sideways. Take v × cos θ.' }, { value: up * t, say: 'You used the upward part for the distance. Sideways is v × cos θ.' }]),
    sense: 'For the same speed, 45° flies farthest, and two angles that add up to 90° land at the same spot.',
  }
}

function ramped(p: { text: string; from: number; to: number; a: number }): Problem {
  const diff = p.to ** 2 - p.from ** 2
  const A = Math.sign(diff) * p.a
  const d = diff / (2 * A)
  const size = Math.abs(diff)
  return {
    text: p.text,
    have: `${p.from} → ${p.to} m/s, ${p.a} m/s²`,
    steps: [
      { title: 'Pick the equation', op: 'no time given', gives: 'v² = v₀² + 2ad', work: 'You have v₀, v and a, and want d. Nobody mentions the time, so take the one without t: **v² = v₀² + 2ad**', why: 'Write down what you have and what you want. The quantity nobody mentions picks the equation.', ask: { kind: 'pick', q: 'Which equation has no time in it?', options: ['v² = v₀² + 2ad', 'v = v₀ + at', 'd = v₀t + ½at²'], why: ['Speeds, acceleration and distance, and no t.', 'This one has t, and it has no distance.', 'You would need the time first.'] } },
      { title: 'Subtract the squares', op: 'v² − v₀²', gives: `difference ${n3(size)}`, work: `${p.to}² − ${p.from}² = ${n3(p.to ** 2)} − ${n3(p.from ** 2)} = **${n3(diff)}**${diff < 0 ? ', and a is negative too, so the signs cancel' : ''}`, why: 'Square each speed first, then subtract. Never the other way round.', ask: ask('How big is the difference of the squares? (without the sign)', size, '', [{ value: (p.to - p.from) ** 2, say: 'You subtracted first and squared after. Square each one first.' }]) },
      { title: 'Divide by 2a', op: `÷ (2 × ${p.a})`, gives: `${n3(d)} m`, work: `${n3(size)} ÷ (2 × ${p.a}) = **${n3(d)} m**`, why: 'Twice the acceleration needs half the distance.' },
    ],
    answer: ask('What is the distance, in meters?', d, 'm', [{ value: 2 * d, say: 'The 2 got lost. Divide by 2 × a.' }, { value: Math.abs(p.to - p.from) / p.a, say: 'That is the time, in seconds. The question asks for a distance.' }, { value: (p.to - p.from) ** 2 / (2 * p.a), say: 'Square each speed first, then subtract.' }]),
    sense: 'Twice the speed needs four times the distance to stop.',
  }
}

function drag(p: { text: string; m: number; F: number; mu: number }): Problem {
  const N = p.m * 10
  const f = p.mu * N
  const net = p.F - f
  const a = net / p.m
  return {
    text: `${p.text} ${G}`,
    have: `${p.m} kg, ${p.F} N, μₖ = ${p.mu}`,
    steps: [
      { title: 'Find the normal force', op: '× g', gives: `N = ${n3(N)} N`, work: `Flat floor and a level pull: N = mg = ${p.m} × 10 = **${n3(N)} N**`, why: 'The floor carries the weight. Friction needs this force, not the mass.', ask: ask('What is the normal force, in N?', N, 'N') },
      { title: 'Find the friction', op: `× ${p.mu}`, gives: `friction ${n3(f)} N`, work: `μₖN = ${p.mu} × ${n3(N)} = **${n3(f)} N**, against the motion`, why: 'μ says what share of the normal force turns into friction.', ask: ask('How large is the friction, in N?', f, 'N', [{ value: p.mu * p.m, say: 'You used the mass. Friction is μ times the normal force, in newtons.' }]) },
      { title: 'Add the forces as arrows', op: `${p.F} − ${n3(f)}`, gives: `net ${n3(net)} N`, work: `${p.F} N forward and ${n3(f)} N back: **${n3(net)} N** forward`, why: 'Only the net force speeds something up.', ask: ask('What is the net force, in N?', net, 'N', [{ value: p.F + f, say: 'Friction points backward, so subtract it.' }]) },
      { title: 'Divide by the mass', op: `÷ ${p.m} kg`, gives: `${n3(a)} m/s²`, work: `a = ${n3(net)} ÷ ${p.m} = **${n3(a)} m/s²**`, why: 'F = ma, with the net force.' },
    ],
    answer: ask('What is the acceleration, in m/s²?', a, 'm/s²', [{ value: p.F / p.m, say: 'You left out the friction.' }, { value: f / p.m, say: 'You used only the friction. The net force is pull minus friction.' }, { value: (p.F + f) / p.m, say: 'Friction works against the motion. Subtract it.' }, { value: (p.F - p.mu * p.m) / p.m, say: 'Friction is μ × mg. You used the mass instead of the weight.' }]),
    sense: `Without friction it would be ${n3(p.F / p.m)} m/s², so the answer must be smaller.`,
  }
}

function slope(p: { text: string; m: number; deg: 30 | 37 | 53; mu: number }): Problem {
  const [s, c] = TRIG[p.deg]
  const mg = p.m * 10
  const down = mg * s
  const N = mg * c
  const f = p.mu * N
  const a = (down - f) / p.m
  return {
    text: `${p.text} (g = 10 m/s², sin ${p.deg}° = ${s}, cos ${p.deg}° = ${c}.)`,
    have: `${p.m} kg, ${p.deg}°, μₖ = ${p.mu}`,
    steps: [
      { title: 'Split the weight', op: `mg sin ${p.deg}°`, gives: `${n3(down)} N down the ramp`, work: `mg = ${n3(mg)} N. Along the ramp: ${n3(mg)} × ${s} = **${n3(down)} N**. Into the ramp: ${n3(mg)} × ${c} = **${n3(N)} N**`, why: 'Tilt your axes to fit the ramp. Then only the weight needs splitting. Sine goes along: on a flat floor it is zero, and nothing slides.', ask: ask('How hard does gravity pull it along the ramp, in N?', down, 'N', [{ value: N, say: 'That is the part into the ramp. Along the ramp is mg sin θ.' }, { value: mg, say: 'That is the whole weight. Only a part of it points along the ramp.' }]) },
      { title: 'Find the friction', op: 'μ × mg cos θ', gives: `friction ${n3(f)} N`, work: `N = ${n3(N)} N, so friction = ${p.mu} × ${n3(N)} = **${n3(f)} N**, up the ramp`, why: 'The ramp only carries the part of the weight that presses into it.', ask: ask('How large is the friction, in N?', f, 'N', [{ value: p.mu * mg, say: 'On a ramp the normal force is not mg. It is mg cos θ.' }]) },
      { title: 'Take the difference', op: `${n3(down)} − ${n3(f)}`, gives: `net ${n3(down - f)} N`, work: `${n3(down)} − ${n3(f)} = **${n3(down - f)} N** down the ramp`, why: 'It slides down, so friction points up.', ask: ask('What is the net force, in N?', down - f, 'N') },
      { title: 'Divide by the mass', op: `÷ ${p.m} kg`, gives: `${n3(a)} m/s²`, work: `${n3(down - f)} ÷ ${p.m} = **${n3(a)} m/s²**`, why: 'F = ma once more. The mass would cancel if you left it as a letter.' },
    ],
    answer: ask('What is the acceleration, in m/s²?', a, 'm/s²', [{ value: 10 * s, say: 'That is without friction.' }, { value: 10 * (s - p.mu), say: 'You used N = mg. On a ramp it is mg cos θ.' }, { value: 10 * (c - p.mu * s), say: 'Sine and cosine are swapped. Along the ramp is mg sin θ.' }]),
    sense: `Without friction it would be g sin θ = ${n3(10 * s)} m/s². With friction it must be less, and never more than 10.`,
  }
}

function seesaw(p: { text: string; w1: number; d1: number; w2: number }): Problem {
  const T = p.w1 * p.d1
  const d = T / p.w2
  return {
    text: p.text,
    have: `${p.w1} N at ${p.d1} m, ${p.w2} N at ?`,
    steps: [
      { title: 'Put the pivot where it turns', op: 'choose pivot', gives: 'two torques left', work: 'Measure all distances from the **support**. Its own push then has no lever arm and drops out.', why: 'A force that acts at the pivot can’t turn anything. So choose the pivot where the force you don’t know acts.', ask: { kind: 'pick', q: 'From where do you measure the distances?', options: ['From the support', 'From the end of the board', 'From the heavier side'], why: ['Then the push of the support drops out.', 'It would work, but then you also need the push of the support.', 'Then that weight drops out, and it is the one you are asked about.'] } },
      { title: 'Find the torque you know', op: `× ${p.d1} m`, gives: `${n3(T)} N·m`, work: `${p.w1} N × ${p.d1} m = **${n3(T)} N·m**`, why: 'Torque is force × distance from the pivot, when they meet at a right angle.', ask: ask('What is the known torque, in N·m?', T, 'N·m') },
      { title: 'Balance it', op: `÷ ${p.w2} N`, gives: `${n3(d)} m`, work: `${p.w2} × d = ${n3(T)}, so d = **${n3(d)} m**`, why: 'It doesn’t turn, so the torque one way equals the torque the other way.' },
    ],
    answer: ask('At what distance from the support, in meters?', d, 'm', [{ value: (p.d1 * p.w2) / p.w1, say: 'It is upside down. The heavier one must sit closer.' }, { value: p.d1, say: 'Equal distances only balance equal weights.' }]),
    sense: p.w2 > p.w1 ? 'The heavier side must sit closer to the support.' : 'The lighter side must sit farther from the support.',
  }
}

function arm(p: { text: string; at: number; arm: number; armAt: number; load: number; loadAt: number }): Problem {
  const a = p.arm * p.armAt
  const b = p.load * p.loadAt
  const F = (a + b) / p.at
  return {
    text: `${p.text} The forearm is level. It weighs ${p.arm} N, and that acts ${p.armAt} cm from the elbow. The ball weighs ${p.load} N and is ${p.loadAt} cm from the elbow. The biceps pulls straight up, ${p.at} cm from the elbow. How hard does it pull?`,
    have: `${p.arm} N, ${p.load} N and 3 distances`,
    steps: [
      { title: 'Torque of the forearm', op: 'weight × arm', gives: `${n3(a)} N·cm`, work: `Pivot at the elbow: ${p.arm} × ${p.armAt} = **${n3(a)} N·cm**`, why: 'The elbow is the pivot, so the force inside the joint drops out. All distances are in cm, so cm may stay.', ask: ask('What is the torque of the forearm’s weight, in N·cm?', a, 'N·cm') },
      { title: 'Torque of the ball', op: '+ ball', gives: `${n3(a + b)} N·cm in all`, work: `${p.load} × ${p.loadAt} = ${n3(b)} N·cm. Together: **${n3(a + b)} N·cm**`, why: 'Both turn the arm down, so they add up.', ask: ask('How much torque turns the arm down in all, in N·cm?', a + b, 'N·cm', [{ value: b, say: 'That is only the ball. The forearm turns it down too.' }]) },
      { title: 'Let the muscle balance it', op: `÷ ${p.at} cm`, gives: `${n3(F)} N`, work: `F × ${p.at} = ${n3(a + b)}, so F = **${n3(F)} N**`, why: 'The muscle has a very short lever, so it must pull very hard.' },
    ],
    answer: ask('How hard does the biceps pull, in N?', F, 'N', [{ value: b / p.at, say: 'You forgot the weight of the forearm.' }, { value: p.arm + p.load, say: 'Forces alone don’t balance here. Compare torques: force × distance.' }]),
    sense: `The muscle sits much closer to the elbow than the ball, so it must pull many times harder than ${p.load} N.`,
  }
}

function stop(p: { text: string; m: number; v: number; d: number }): Problem {
  const K = (p.m * p.v ** 2) / 2
  const F = K / p.d
  return {
    text: p.text,
    have: `${n3(p.m)} kg, ${p.v} m/s, ${n3(p.d)} m`,
    steps: [
      { title: 'Find its kinetic energy', op: '½mv²', gives: `${n3(K)} J`, work: `½ × ${n3(p.m)} × ${p.v}² = **${n3(K)} J**`, why: 'All of this has to be taken away before it stands still.', ask: ask('What is the kinetic energy, in joules?', K, 'J', [{ value: 2 * K, say: 'The ½ is missing.' }, { value: (p.m * p.v) / 2, say: 'The speed must be squared.' }], { show: n3(K) }) },
      { title: 'Set it equal to the work', op: 'work = change in KE', gives: `F × ${n3(p.d)} = ${n3(K)}`, work: `F × ${n3(p.d)} m = **${n3(K)} J**`, why: 'The work–energy theorem: the net work is the change in kinetic energy. No time needed.', ask: { kind: 'pick', q: 'What must the stopping force do?', options: ['Work equal to the kinetic energy', 'Work equal to the momentum', 'A force equal to the weight'], why: ['Force × distance takes away exactly ½mv².', 'Momentum goes with force × time. Here you have a distance.', 'Nothing here says that gravity stops it.'] } },
      { title: 'Divide by the distance', op: `÷ ${n3(p.d)} m`, gives: `${n3(F)} N`, work: `${n3(K)} ÷ ${n3(p.d)} = **${n3(F)} N**`, why: 'The longer the way, the gentler the force. That is what airbags and crumple zones do.' },
    ],
    answer: ask('What is the average force, in N?', F, 'N', [{ value: 2 * F, say: 'The ½ of ½mv² is missing.' }, { value: (p.m * p.v) / p.d / 2, say: 'The speed must be squared.' }, { value: (p.m * p.v) / p.d, say: 'You used mv, the momentum. Use ½mv².' }, { value: K * p.d, say: 'You multiplied by the distance. Work is F × d, so divide.' }], { show: n3(F) }),
    sense: 'Twice the stopping distance halves the force. Twice the speed makes it four times as large.',
  }
}

function hill(p: { text: string; m: number; h: number; lost: number }): Problem {
  const U = p.m * 10 * p.h
  const K = U - p.lost
  const v = Math.sqrt((2 * K) / p.m)
  return {
    text: `${p.text} ${G}`,
    have: `${p.m} kg, ${p.h} m high`,
    steps: [
      { title: 'Find the energy at the top', op: 'mgh', gives: `${n3(U)} J`, work: `${p.m} × 10 × ${p.h} = **${n3(U)} J**`, why: 'At rest at the top, all of it is stored as height.', ask: ask('What is the energy at the top, in joules?', U, 'J', [], { show: n3(U) }) },
      { title: 'Take off what friction ate', op: `− ${n3(p.lost)} J`, gives: `${n3(K)} J of motion`, work: `${n3(U)} − ${n3(p.lost)} = **${n3(K)} J** left as motion`, why: 'Energy isn’t lost, but this part is now heat. It can’t turn into speed.', ask: ask('How much is left as motion, in joules?', K, 'J', [{ value: U + p.lost, say: 'Friction takes energy away. Subtract it.' }], { show: n3(K) }) },
      { title: 'Turn it into v²', op: '× 2 ÷ m', gives: `v² = ${n3((2 * K) / p.m)}`, work: `½mv² = ${n3(K)}, so v² = 2 × ${n3(K)} ÷ ${p.m} = **${n3((2 * K) / p.m)}**`, why: 'Undo the ½ and the mass.', ask: ask('What is v²?', (2 * K) / p.m, '', [{ value: K / p.m, say: 'The ½ got lost. Multiply by 2.' }]) },
      { title: 'Take the root', op: '√', gives: `${n3(v)} m/s`, work: `√${n3((2 * K) / p.m)} = **${n3(v)} m/s**`, why: 'The path didn’t matter, only the height and the heat.' },
    ],
    answer: ask('How fast is it at the bottom, in m/s?', v, 'm/s', [{ value: Math.sqrt(20 * p.h), say: 'That is without friction. Take the heat off first.' }, { value: v * v, say: 'That is v². Take the root.' }, { value: Math.sqrt(K / p.m), say: 'The ½ of ½mv² got lost.' }]),
    sense: `Without friction it would reach √(2gh) ≈ ${n3(Math.sqrt(20 * p.h))} m/s. The answer must be lower.`,
  }
}

function climb(p: { text: string; m: number; h: number; t: number; eff: number }): Problem {
  const W = p.m * 10 * p.h
  const P = W / p.t
  const total = (P * 100) / p.eff
  return {
    text: `${p.text} ${G}`,
    have: `${p.m} kg, ${p.h} m, ${p.t} s`,
    steps: [
      { title: 'Find the useful work', op: 'mgh', gives: `${n3(W)} J`, work: `${p.m} × 10 × ${p.h} = **${n3(W)} J**`, why: 'Only the height counts, however long the stairs are.', ask: ask('How much useful work is done, in joules?', W, 'J', [], { show: n3(W) }) },
      { title: 'Divide by the time', op: `÷ ${p.t} s`, gives: `${n3(P)} W useful`, work: `${n3(W)} ÷ ${p.t} = **${n3(P)} W**`, why: 'Power is how fast the work gets done.', ask: ask('What is the useful power, in watts?', P, 'W', [{ value: W * p.t, say: 'You multiplied. A watt is a joule per second.' }]) },
      { title: 'Allow for the waste', op: `÷ ${p.eff / 100}`, gives: `${n3(total)} W in all`, work: `Only ${p.eff}% is useful, so ${n3(P)} ÷ ${p.eff / 100} = **${n3(total)} W**`, why: 'The useful part is a share of what goes in. So what goes in must be larger: divide.' },
    ],
    answer: ask('How much power goes in, in watts?', total, 'W', [{ value: P, say: `That is only the useful part. ${100 - p.eff}% is lost as heat on top.` }, { value: (P * p.eff) / 100, say: 'You multiplied by the efficiency. What goes in must be more than what comes out.' }], { show: n3(total) }),
    sense: 'What goes in is always more than what comes out.',
  }
}

function ripple(p: { text: string; L: number; half?: number; fit?: [n: number, m: number]; beat?: [n: number, s: number]; T?: number }): Problem {
  const f = p.beat ? p.beat[0] / p.beat[1] : 1 / p.T!
  const v = p.L * f
  return {
    text: p.text,
    have: p.half ? `crest to trough ${p.half} m` : `${p.fit![0]} waves in ${p.fit![1]} m`,
    steps: [
      { title: 'Find the wavelength', op: p.half ? '× 2' : `÷ ${p.fit![0]}`, gives: `λ = ${n3(p.L)} m`, work: p.half ? `Crest to trough is **half** a wave, so λ = 2 × ${p.half} = **${n3(p.L)} m**` : `${p.fit![1]} m ÷ ${p.fit![0]} waves = **${n3(p.L)} m**`, why: 'A wavelength goes from one crest to the next crest.', ask: ask('What is the wavelength, in m?', p.L, 'm', p.half ? [{ value: p.half, say: 'Crest to trough is only half a wave.' }] : [{ value: p.fit![0] / p.fit![1], say: 'It is upside down. You want meters per wave.' }]) },
      { title: 'Find the frequency', op: p.beat ? 'waves ÷ seconds' : '1 ÷ T', gives: `f = ${n3(f)} Hz`, work: p.beat ? `${p.beat[0]} waves ÷ ${p.beat[1]} s = **${n3(f)} Hz**` : `f = 1 ÷ T = 1 ÷ ${p.T} = **${n3(f)} Hz**`, why: 'Frequency is how many waves pass in one second.', ask: ask('What is the frequency, in Hz?', f, 'Hz', [{ value: 1 / f, say: 'That is the period, the seconds for one wave. Turn it over.' }]) },
      { title: 'Multiply', op: 'λ × f', gives: `${n3(v)} m/s`, work: `v = fλ = ${n3(f)} × ${n3(p.L)} = **${n3(v)} m/s**`, why: 'Each second f waves go by, and each is λ long.' },
    ],
    answer: ask('How fast does the wave travel, in m/s?', v, 'm/s', [{ value: v / 2, say: p.half ? 'Crest to trough is only half a wavelength. Double it.' : 'Check the wavelength: meters ÷ number of waves.' }, { value: p.L / f, say: 'You divided by the frequency. Speed is f × λ.' }]),
    sense: 'Check the units: waves per second × meters per wave = meters per second.',
  }
}

export const MECHANICS: Skill[] = [
  {
    id: 'speed-distance', code: '4A.1', lesson: '4A.1-3', title: 'Speeding up and braking', emoji: '🚗',
    spot: 'Constant acceleration: some of v₀, v, a, d and t are given.',
    first: first(['List what you have and what you want', 'The quantity nobody mentions picks the equation.'], ['Use d = v × t', 'That only works at constant speed.'], ['Add up all the numbers with m/s in them', 'Adding speeds doesn’t give a distance.'], ['Find the force', 'You have no mass, and nobody asks for a force.']),
    problems: [
      ramped({ text: 'A car at 20 m/s brakes at 5 m/s² until it stands still. How far does it go?', from: 20, to: 0, a: 5 }),
      ramped({ text: 'A train at 30 m/s brakes at 6 m/s² until it stands still. How far does it go?', from: 30, to: 0, a: 6 }),
      ramped({ text: 'A plane starts from rest and speeds up at 3 m/s². It takes off at 60 m/s. How long must the runway be, in meters?', from: 0, to: 60, a: 3 }),
      ramped({ text: 'A cheetah speeds up from 10 to 20 m/s at 5 m/s². What distance does it cover meanwhile?', from: 10, to: 20, a: 5 }),
      ramped({ text: 'A cyclist slows from 12 to 4 m/s at 4 m/s². What distance does that take?', from: 12, to: 4, a: 4 }),
    ],
  },
  {
    id: 'thrown-sideways', code: '4A.1', lesson: '4A.1-4', title: 'Thrown sideways off an edge', emoji: '🏀',
    spot: 'Something leaves an edge moving level. You get the height and the speed.',
    first: first(['Get the time from the fall', 'The time is the bridge between down and sideways.'], ['Divide the height by the speed', 'The height is down and the speed is sideways. They don’t mix.'], ['Multiply the speed by the height', 'Sideways distance is speed × time.'], ['Find the angle of the throw', 'It leaves level, so there is nothing to split.']),
    problems: [
      table({ text: 'A ball rolls off a 20 m high roof at 8 m/s. How far from the wall does it land?', v: 8, h: 20 }),
      table({ text: 'A stone is thrown level at 12 m/s from a cliff 45 m high. How far out does it land?', v: 12, h: 45 }),
      table({ text: 'A marble leaves a table 1.25 m high at 4 m/s. How far from the table does it land?', v: 4, h: 1.25 }),
      table({ text: 'A plane flies level at 25 m/s, 80 m up, and drops a parcel. How far ahead does it land?', v: 25, h: 80 }),
      table({ text: 'A motorcycle leaves a ledge 5 m high, moving level at 18 m/s. How far does it get?', v: 18, h: 5 }),
    ],
  },
  {
    id: 'thrown-angle', code: '4A.1', lesson: '4A.1-4', title: 'Thrown at an angle', emoji: '⚽',
    spot: 'You get a start speed and an angle above the ground.',
    first: first(['Split the speed into up and sideways', 'Up gives the time, sideways gives the distance.'], ['Multiply the speed by the angle', 'An angle enters through sine and cosine.'], ['Divide the speed by g', 'Only the upward part fights gravity, so split first.'], ['Find the height at the top', 'You don’t need it for the distance.']),
    problems: [
      lob({ text: 'A ball is kicked at 25 m/s, 37° above level ground. How far away does it land?', v: 25, deg: 37 }),
      lob({ text: 'An arrow leaves at 50 m/s, 53° above level ground. How far away does it land?', v: 50, deg: 53 }),
      lob({ text: 'A ball is thrown at 20 m/s, 30° above level ground. How far away does it land?', v: 20, deg: 30 }),
      lob({ text: 'A frog jumps at 5 m/s, 37° above level ground. How far does it get?', v: 5, deg: 37 }),
      lob({ text: 'A toy rocket leaves the ground at 10 m/s, 53° above level. How far away does it land?', v: 10, deg: 53 }),
    ],
  },
  {
    id: 'pull-friction', code: '4A.2', lesson: '4A.2-3', title: 'Pulling against friction', emoji: '📦',
    spot: 'A pull, a mass and a μ, on a flat floor.',
    first: first(['Draw every force on the box', 'Weight, normal force, pull, friction. Then the net force is easy to see.'], ['Divide the pull by the mass', 'The pull isn’t the net force. Friction holds back.'], ['Multiply the pull by μ', 'μ goes with the normal force, not with the pull.'], ['Find the kinetic energy', 'No speed is given, and the question is about force and acceleration.']),
    problems: [
      drag({ text: 'You pull a 10 kg box over the floor with a level force of 50 N. μₖ is 0.2. What is its acceleration?', m: 10, F: 50, mu: 0.2 }),
      drag({ text: 'A 20 kg sled is pulled with a level force of 100 N. μₖ is 0.25. What is its acceleration?', m: 20, F: 100, mu: 0.25 }),
      drag({ text: 'A 5 kg bag slides along the floor, pulled by a level 30 N. μₖ is 0.4. What is its acceleration?', m: 5, F: 30, mu: 0.4 }),
      drag({ text: 'A 50 kg crate is pushed with a level 300 N and is already sliding. μₖ is 0.5. What is its acceleration?', m: 50, F: 300, mu: 0.5 }),
      drag({ text: 'A 4 kg toy is pulled over a carpet with a level 22 N. μₖ is 0.3. What is its acceleration?', m: 4, F: 22, mu: 0.3 }),
    ],
  },
  {
    id: 'ramp-slide', code: '4A.2', lesson: '4A.2-3', title: 'Sliding down a ramp', emoji: '🛷',
    spot: 'A mass on a slope, with an angle and maybe a μ.',
    first: first(['Split the weight along and into the ramp', 'One part pulls it down, the other sets the friction.'], ['Set the normal force to mg', 'That is only true on a flat floor.'], ['Use a = g', 'The ramp carries part of the weight, so it speeds up less.'], ['Split the friction into up and sideways', 'Tilt your axes instead. Then friction already lies along one of them.']),
    problems: [
      slope({ text: 'A 10 kg box slides down a 37° ramp. μₖ is 0.25. What is its acceleration?', m: 10, deg: 37, mu: 0.25 }),
      slope({ text: 'A 5 kg box slides down a 53° ramp. μₖ is 0.5. What is its acceleration?', m: 5, deg: 53, mu: 0.5 }),
      slope({ text: 'A 20 kg sled slides down a 37° slope. μₖ is 0.5. What is its acceleration?', m: 20, deg: 37, mu: 0.5 }),
      slope({ text: 'A 2 kg book slides down a board tilted at 37°. μₖ is 0.1. What is its acceleration?', m: 2, deg: 37, mu: 0.1 }),
      slope({ text: 'A 10 kg suitcase slides down a 30° chute. μₖ is 0.2. What is its acceleration?', m: 10, deg: 30, mu: 0.2 }),
    ],
  },
  {
    id: 'seesaw', code: '4A.3', lesson: '4A.3-2', title: 'Balance a seesaw', emoji: '⚖️',
    spot: 'Two weights on a board, and one distance is missing.',
    first: first(['Choose the pivot', 'All the distances are measured from there.'], ['Set the two weights equal', 'It is the torques that must be equal, not the forces.'], ['Add the two weights', 'That gives the push of the support, which nobody asked for.'], ['Divide the weights by g', 'You need forces here, and weights in newtons are already forces.']),
    problems: [
      seesaw({ text: 'A child who weighs 300 N sits 2 m from the middle of a seesaw. Where must a 400 N child sit on the other side to balance it?', w1: 300, d1: 2, w2: 400 }),
      seesaw({ text: 'A 200 N toddler sits 3 m from the middle of a seesaw. Where must a 500 N child sit on the other side?', w1: 200, d1: 3, w2: 500 }),
      seesaw({ text: 'A 600 N person stands 1.5 m from the support of a plank. Where must a 500 N friend stand on the other side to keep it level?', w1: 600, d1: 1.5, w2: 500 }),
      seesaw({ text: 'A 250 N load hangs 2.4 m from the pivot of a crane arm. Where on the other side must a 750 N counterweight hang?', w1: 250, d1: 2.4, w2: 750 }),
      seesaw({ text: 'A 90 N bucket hangs 0.4 m from the pivot of a pole. Where on the other side must a 120 N bucket hang?', w1: 90, d1: 0.4, w2: 120 }),
    ],
  },
  {
    id: 'biceps', code: '4A.3', lesson: '4A.3-3', title: 'How hard does the muscle pull?', emoji: '💪',
    spot: 'A forearm holds something, and the muscle attaches close to the joint.',
    first: first(['Put the pivot at the elbow', 'Then the unknown force in the joint drops out.'], ['Add up all the weights', 'The muscle has a short lever, so it needs much more than the weights.'], ['Put the pivot at the ball', 'Then the force in the elbow stays in, and you don’t know it.'], ['Find the speed of the ball', 'Nothing moves. This is about balance.']),
    problems: [
      arm({ text: 'You hold a ball.', at: 4, arm: 20, armAt: 15, load: 50, loadAt: 30 }),
      arm({ text: 'You hold a bowling ball.', at: 5, arm: 15, armAt: 16, load: 40, loadAt: 34 }),
      arm({ text: 'You hold a heavy medicine ball.', at: 4, arm: 20, armAt: 16, load: 80, loadAt: 36 }),
      arm({ text: 'You hold a metal ball.', at: 5, arm: 25, armAt: 14, load: 30, loadAt: 35 }),
      arm({ text: 'A child holds a small ball.', at: 4, arm: 15, armAt: 16, load: 10, loadAt: 34 }),
    ],
  },
  {
    id: 'stopping-force', code: '4A.4', lesson: '4A.4-2', title: 'The force that stops it', emoji: '🛑',
    spot: 'A mass, a speed and a stopping distance, but no time.',
    first: first(['Find the kinetic energy', 'The force has to take it all away over the distance.'], ['Multiply mass and speed', 'That is momentum. It helps when a time is given.'], ['Find the weight', 'Gravity isn’t what stops it here.'], ['Divide the distance by the speed', 'It slows down on the way, so that isn’t the time either.']),
    problems: [
      stop({ text: 'A 1,000 kg car at 20 m/s stops within 40 m. What is the average braking force?', m: 1000, v: 20, d: 40 }),
      stop({ text: 'In a crash, a seat belt stops a 60 kg person from 15 m/s within 0.5 m. What is the average force?', m: 60, v: 15, d: 0.5 }),
      stop({ text: 'A 0.15 kg baseball at 40 m/s is stopped by a glove within 0.2 m. What is the average force?', m: 0.15, v: 40, d: 0.2 }),
      stop({ text: 'An 80 kg skater at 5 m/s glides to a stop in 20 m. What is the average friction force?', m: 80, v: 5, d: 20 }),
      stop({ text: 'A 0.01 kg bullet at 400 m/s stops 0.1 m deep in wood. What is the average force?', m: 0.01, v: 400, d: 0.1 }),
    ],
  },
  {
    id: 'hill-speed', code: '4A.5', lesson: '4A.5-3', title: 'Down the hill with friction', emoji: '🎿',
    spot: 'You get a height and the energy lost to friction, and must find the speed.',
    first: first(['Find the energy at the top', 'Then follow where it goes: some to heat, the rest to speed.'], ['Use v = √(2gh) right away', 'That only works when nothing is lost to friction.'], ['Find the time it takes', 'Energy needs no time, and you don’t know the shape of the hill.'], ['Find the force along the hill', 'The slope may change on the way. Energy only asks for the height.']),
    problems: [
      hill({ text: 'A 50 kg skier starts at rest on an 8 m high hill. Friction turns 1,500 J into heat. How fast is the skier at the bottom?', m: 50, h: 8, lost: 1500 }),
      hill({ text: 'A 60 kg snowboarder starts at rest 10 m up. Friction turns 1,680 J into heat. How fast is the rider at the bottom?', m: 60, h: 10, lost: 1680 }),
      hill({ text: 'A 20 kg sled starts at rest on a 5 m high slope. Friction turns 360 J into heat. How fast is it at the bottom?', m: 20, h: 5, lost: 360 }),
      hill({ text: 'A 2 kg ball drops from rest, 20 m up. Air drag turns 175 J into heat. How fast does it hit the ground?', m: 2, h: 20, lost: 175 }),
      hill({ text: 'A 70 kg person starts at rest on a 6 m high water slide. Friction turns 700 J into heat. How fast is the person at the bottom?', m: 70, h: 6, lost: 700 }),
    ],
  },
  {
    id: 'climb-power', code: '4A.5', lesson: '4A.5-4', title: 'Power and efficiency', emoji: '🧗',
    spot: 'A weight is lifted in some time, and only a part of the energy is useful.',
    first: first(['Find the useful work, mgh', 'Then the time gives the power, and the efficiency gives what goes in.'], ['Multiply the mass by the time', 'Power is work per second.'], ['Multiply by the efficiency first', 'You need something to apply it to: the useful power.'], ['Measure the length of the stairs', 'Only the height counts against gravity.']),
    problems: [
      climb({ text: 'A 60 kg person climbs 10 m of stairs in 20 s. Muscles are 25% efficient. How much power does the body use?', m: 60, h: 10, t: 20, eff: 25 }),
      climb({ text: 'A 50 kg hiker climbs 12 m in 30 s. Muscles work at 20% efficiency. How much power does the body use?', m: 50, h: 12, t: 30, eff: 20 }),
      climb({ text: 'An 80 kg firefighter climbs 9 m in 20 s at 20% efficiency. How much power does the body use?', m: 80, h: 9, t: 20, eff: 20 }),
      climb({ text: 'A motor lifts 200 kg by 15 m in 60 s. It is 80% efficient. How much power does it draw?', m: 200, h: 15, t: 60, eff: 80 }),
      climb({ text: 'A 75 kg athlete runs up 4 m of stairs in 5 s at 25% efficiency. How much power does the body use?', m: 75, h: 4, t: 5, eff: 25 }),
    ],
  },
  {
    id: 'wave-speed', code: '4A.6', lesson: '4A.6-3', title: 'Speed of a wave', emoji: '🌊',
    spot: 'You get distances along a wave and how often it swings.',
    first: first(['Find one whole wavelength', 'Crest to crest. Then multiply by the frequency.'], ['Find the height of the wave', 'The amplitude doesn’t change the speed.'], ['Multiply the period by the distance', 'You need waves per second, which is 1 ÷ period.'], ['Use 340 m/s', 'That is sound in air. Other waves have other speeds.']),
    problems: [
      ripple({ text: 'On a lake, a crest is 1.5 m from the next trough. 10 waves pass a post in 20 s. How fast do the waves travel?', L: 3, half: 1.5, beat: [10, 20] }),
      ripple({ text: 'On a rope, a crest is 0.2 m from the next trough. 30 waves pass in 10 s. How fast do they travel?', L: 0.4, half: 0.2, beat: [30, 10] }),
      ripple({ text: 'Exactly 4 whole waves fit on 2 m of string. One full swing takes 0.25 s. How fast do the waves travel?', L: 0.5, fit: [4, 2], T: 0.25 }),
      ripple({ text: 'On the sea, a crest is 2.5 m from the next trough. 12 waves pass a buoy in 60 s. How fast do they travel?', L: 5, half: 2.5, beat: [12, 60] }),
      ripple({ text: 'Exactly 5 whole waves fit into a 10 m pool. One full swing takes 4 s. How fast do the waves travel?', L: 2, fit: [5, 10], T: 4 }),
    ],
  },
]
