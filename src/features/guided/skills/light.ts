import { n3, sci } from '../format'
import type { Problem, Skill } from '../types'
import { ask, first, paren } from './build'

/** 4D: sound, light and lenses. Original problems with sound at 340 m/s. */

function loud(p: { text: string; I: number; hint?: boolean }): Problem {
  const ratio = p.I / 1e-12
  const log = Number(Math.log10(ratio).toFixed(1))
  const I = sci(p.I, 1)
  const R = sci(ratio, 1)
  return {
    text: `${p.text} is ${I} W/m². How many decibels is that? (The quietest sound is 10⁻¹² W/m².${p.hint ? ' log 2 ≈ 0.3.' : ''})`,
    have: `${I} W/m²`,
    steps: [
      { title: 'Compare with the quietest sound', op: '÷ 10⁻¹²', gives: R, work: `(${I}) ÷ 10⁻¹² = **${R}**`, why: 'Decibels say how many times stronger than the threshold of hearing a sound is. Dividing by 10⁻¹² adds 12 to the exponent.', ask: ask('How many times stronger is it?', ratio, '', [], { show: R }) },
      { title: 'Take the log', op: 'log', gives: `log = ${n3(log)}`, work: `log(${R}) = **${n3(log)}**`, why: 'The exponent, plus a bit if the front number is above 1.', ask: ask('What is the log of that?', log, '', [], { tol: 0.02 }) },
      { title: 'Times ten', op: '× 10', gives: `${n3(log * 10)} dB`, work: `10 × ${n3(log)} = **${n3(log * 10)} dB**`, why: '“Deci” means a tenth: ten decibels make one bel.' },
    ],
    answer: ask('How many decibels?', log * 10, 'dB', [{ value: log, say: 'That is in bels. Multiply by 10.' }, { value: 10 * (log - 12), say: 'Compare with 10⁻¹² first. A plain log of the intensity isn’t decibels.' }], { tol: 0.015 }),
    sense: 'A whisper is about 30 dB, talking 60, a loud concert 110. Every +10 dB is ten times the intensity.',
  }
}

function siren(p: { text: string; f: number; v: number; away?: boolean }): Problem {
  const bottom = p.away ? 340 + p.v : 340 - p.v
  const f = (p.f * 340) / bottom
  return {
    text: `${p.text} (Sound: 340 m/s.)`,
    have: `${n3(p.f)} Hz, ${p.v} m/s ${p.away ? 'away' : 'closer'}`,
    steps: [
      { title: 'Higher or lower?', op: 'think first', gives: p.away ? 'lower' : 'higher', work: `The source ${p.away ? 'moves away, so the waves are stretched and the pitch is **lower**' : 'comes closer, so the waves are squeezed and the pitch is **higher**'}.`, why: 'Decide this before you touch the formula. It tells you every sign.', ask: { kind: 'pick', q: 'What do you hear?', options: p.away ? ['A lower pitch', 'A higher pitch', 'The same pitch, only quieter'] : ['A higher pitch', 'A lower pitch', 'The same pitch, only louder'], why: p.away ? ['The waves are stretched.', 'That is for a source that comes closer.', 'The motion changes the pitch as well.'] : ['The waves are squeezed.', 'That is for a source that moves away.', 'The motion changes the pitch as well.'] } },
      { title: 'Fix the bottom', op: `340 ${p.away ? '+' : '−'} ${p.v}`, gives: `bottom ${bottom}`, work: `The source moves, so its speed goes on the bottom: 340 ${p.away ? '+' : '−'} ${p.v} = **${bottom}**`, why: p.away ? 'A larger bottom gives a lower pitch.' : 'A smaller bottom gives a higher pitch.', ask: ask('What goes on the bottom, in m/s?', bottom, 'm/s', [{ value: 680 - bottom, say: `Check the sign: the pitch must come out ${p.away ? 'lower' : 'higher'}.` }], { tol: 0.01 }) },
      { title: 'Multiply', op: `× 340/${bottom}`, gives: `${n3(f)} Hz`, work: `$$f' = ${p.f} \\times \\frac{340}{${bottom}} = ${n3(f)}\\ \\text{Hz}$$`, why: 'The listener stands still, so the top is just the speed of sound.' },
    ],
    answer: ask('What frequency do you hear, in Hz?', f, 'Hz', [{ value: (p.f * 340) / (680 - bottom), say: `It went the wrong way. ${p.away ? 'Moving away sounds lower.' : 'Coming closer sounds higher.'}` }, { value: (p.f * bottom) / 340, say: 'The fraction is upside down. The moving source goes on the bottom.' }], { show: n3(f), tol: 0.01 }),
    sense: `It must be ${p.away ? 'below' : 'above'} ${n3(p.f)} Hz, and not by much, because ${p.v} m/s is slow next to sound.`,
  }
}

function tube(p: { text: string; L: number; n: number; closed?: boolean }): Problem {
  const four = p.closed ? 4 : 2
  const lam = (four * p.L) / p.n
  const f = 340 / lam
  return {
    text: `${p.text} (Sound: 340 m/s.)`,
    have: `${p.closed ? 'one end closed' : 'both ends open'}, ${n3(p.L)} m`,
    steps: [
      { title: 'Look at the ends', op: p.closed ? 'one closed' : 'both open', gives: `λ = ${four}L ÷ n`, work: p.closed ? 'One end is closed, so the longest wave has only a **quarter** in the pipe: λ = 4L ÷ n (n odd)' : 'Both ends are open, so the longest wave has a **half** in the pipe: λ = 2L ÷ n', why: 'Air can’t move at a closed end and moves most at an open one. That decides which waves fit.', ask: { kind: 'pick', q: 'Which formula fits this pipe?', options: p.closed ? ['λ = 4L ÷ n', 'λ = 2L ÷ n', 'λ = L ÷ 4n'] : ['λ = 2L ÷ n', 'λ = 4L ÷ n', 'λ = L ÷ 2n'], why: p.closed ? ['A quarter of a wave fits first.', 'That is for two open ends.', 'The wave is longer than the pipe, not shorter.'] : ['Half a wave fits first.', 'That is for one closed end.', 'The wave is longer than the pipe, not shorter.'] } },
      { title: 'Find the wavelength', op: `${four}L ÷ ${p.n}`, gives: `λ = ${n3(lam)} m`, work: `${four} × ${n3(p.L)} ÷ ${p.n} = **${n3(lam)} m**`, why: `n is the number of the harmonic, here ${p.n}.`, ask: ask('What is the wavelength, in m?', lam, 'm') },
      { title: 'Turn it into a frequency', op: '340 ÷ λ', gives: `${n3(f)} Hz`, work: `f = v ÷ λ = 340 ÷ ${n3(lam)} = **${n3(f)} Hz**`, why: 'The pipe picks the wavelength, and the air sets the speed.' },
    ],
    answer: ask('What is the frequency, in Hz?', f, 'Hz', [{ value: p.closed ? f * 2 : f / 2, say: p.closed ? 'That is for a pipe open at both ends.' : 'That is for a pipe closed at one end.' }, { value: 340 / p.L, say: 'The wave isn’t as long as the pipe. Look at the ends.' }, { value: 340 * lam, say: 'You multiplied. f = v ÷ λ.' }], { show: n3(f) }),
    sense: 'Short pipes sound high, long pipes sound low. Closing one end makes the lowest note an octave deeper.',
  }
}

function slits(p: { text: string; nm: number; L: number; mm: number; m: number }): Problem {
  const lam = p.nm * 1e-9
  const d = p.mm * 1e-3
  const top = p.m * lam * p.L
  const y = top / d
  return {
    text: p.text,
    have: `${p.nm} nm, ${p.mm} mm, ${p.L} m`,
    steps: [
      { title: 'Everything in meters', op: 'nm, mm → m', gives: `λ = ${sci(lam)} m`, work: `λ = **${sci(lam)} m** and d = **${sci(d)} m**`, why: 'Three lengths of three sizes. In meters they fit together.', ask: ask('What is the slit distance d in meters?', d, 'm', [], { show: sci(d) }) },
      { title: 'Work out the top', op: 'm × λ × L', gives: sci(top), work: `${p.m} × ${sci(lam)} × ${p.L} = **${sci(top)}**`, why: 'Longer waves and a farther screen spread the pattern.', ask: ask('What is m × λ × L?', top) },
      { title: 'Divide by the slit distance', op: '÷ d', gives: `${n3(y)} m`, work: `${paren(sci(top))} ÷ ${paren(sci(d))} = **${n3(y)} m**`, why: 'd is on the bottom: slits that are closer together spread the light more.' },
    ],
    answer: ask('How far from the middle is it, in meters?', y, 'm', [...(p.m > 1 ? [{ value: y / p.m, say: `That is the first bright line. The question asks for number ${p.m}.` }] : []), { value: (p.m * lam * d) / p.L, say: 'L and d are swapped. The screen distance goes on top.' }]),
    sense: 'The lines are millimeters to centimeters apart: easy to see, even though light waves are tiny.',
  }
}

function bend(p: { text: string; to: string; n1: number; n2: number; s: number }): Problem {
  const top = p.n1 * p.s
  const s = top / p.n2
  const denser = p.n2 > p.n1
  return {
    text: `${p.text} (sin θ₁ = ${p.s}, measured from the normal.) What is sin θ₂?`,
    have: `n₁ = ${p.n1}, n₂ = ${p.n2}, sin θ₁ = ${p.s}`,
    steps: [
      { title: 'Which way does it bend?', op: denser ? 'into denser' : 'into thinner', gives: denser ? 'toward the normal' : 'away from the normal', work: `From n = ${p.n1} to n = ${p.n2}: light gets **${denser ? 'slower' : 'faster'}** and bends **${denser ? 'toward' : 'away from'}** the normal.`, why: 'Know the direction before you calculate. Then a swapped n can’t fool you.', ask: { kind: 'pick', q: 'Which way does the light bend?', options: denser ? ['Toward the normal', 'Away from the normal', 'It goes straight on'] : ['Away from the normal', 'Toward the normal', 'It goes straight on'], why: denser ? [`${p.to} has the higher n, so light is slower there.`, 'That happens when it speeds up.', 'Only if it comes in along the normal, or if both n are equal.'] : [`${p.to} has the lower n, so light is faster there.`, 'That happens when it slows down.', 'Only if it comes in along the normal, or if both n are equal.'] } },
      { title: 'Work out the side you know', op: 'n₁ × sin θ₁', gives: n3(top), work: `${p.n1} × ${p.s} = **${n3(top)}**`, why: 'Snell’s law: n × sin θ is the same on both sides.', ask: ask('What is n₁ × sin θ₁?', top) },
      { title: 'Divide by the other n', op: `÷ ${p.n2}`, gives: `sin θ₂ = ${n3(s, 2)}`, work: `${n3(top)} ÷ ${p.n2} = **${n3(s, 2)}**`, why: 'A larger n needs a smaller sine to give the same product.' },
    ],
    answer: ask('What is sin θ₂?', s, '', [{ value: (p.s * p.n2) / p.n1, say: 'The two n are swapped. Check which way it should bend.' }, { value: p.s, say: 'That would mean no bending at all.' }], { show: n3(s, 2) }),
    sense: denser ? `Toward the normal, so it must be smaller than ${p.s}.` : `Away from the normal, so it must be larger than ${p.s}. Above 1 would mean total internal reflection.`,
  }
}

function lens(p: { text: string; f: number; o: number }): Problem {
  const inv = 1 / p.f - 1 / p.o
  const i = Math.round(1 / inv)
  const m = -i / p.o
  const low = Math.abs(p.f * p.o)
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a)
  const a = (inv * low)
  const k = g(Math.round(Math.abs(a)), low)
  const frac = `${a < 0 ? '−' : ''}${Math.round(Math.abs(a)) / k}/${low / k}`
  return {
    text: p.text,
    have: `f = ${n3(p.f)} cm, object at ${p.o} cm`,
    steps: [
      { title: 'Mind the sign of f', op: p.f > 0 ? 'converging: +' : 'diverging: −', gives: `f = ${n3(p.f)} cm`, work: `A ${p.f > 0 ? 'converging lens has a **positive** f' : 'diverging lens has a **negative** f'}: ${n3(p.f)} cm`, why: 'Converging is plus, diverging is minus. The rest of the signs come out by themselves.', ask: { kind: 'pick', q: 'Which sign does f get?', options: p.f > 0 ? ['Plus', 'Minus', 'It depends on where the object is'] : ['Minus', 'Plus', 'It depends on where the object is'], why: p.f > 0 ? ['It brings light together.', 'Minus is for a lens that spreads light.', 'f belongs to the lens, not to the object.'] : ['It spreads light.', 'Plus is for a lens that brings light together.', 'f belongs to the lens, not to the object.'] } },
      { title: 'Subtract the fractions', op: '1/f − 1/o', gives: `1/i = ${frac}`, work: `1/i = 1/${paren(n3(p.f))} − 1/${p.o} = **${frac}**`, why: 'From 1/f = 1/o + 1/i. Use a common bottom.', ask: ask('What is 1/i? (a fraction is fine)', inv, '', [{ value: 1 / p.f + 1 / p.o, say: 'You added. 1/i = 1/f − 1/o.' }], { show: frac }) },
      { title: 'Turn it over', op: 'flip', gives: `i = ${n3(i)} cm`, work: `i = **${n3(i)} cm**, so the image is ${i > 0 ? '**real**, on the far side' : '**virtual**, on the same side as the object'}`, why: 'You have 1/i, and want i. This flip is the step most people forget.', ask: ask('What is the image distance i, in cm?', i, 'cm', [{ value: inv, say: 'That is 1/i. Turn it over.' }]) },
      { title: 'Find the magnification', op: '−i ÷ o', gives: `m = ${n3(m)}`, work: `m = −i ÷ o = −${paren(n3(i))} ÷ ${p.o} = **${n3(m)}**: ${m > 0 ? 'upright' : 'upside down'} and ${Math.abs(m) > 1 ? 'larger' : 'smaller'}`, why: 'Minus means upside down. Above 1 means larger than the object.' },
    ],
    answer: ask('What is the magnification, with its sign?', m, '', [{ value: i, say: 'That is the image distance. The magnification is −i ÷ o.' }, { value: -p.o / i, say: 'It is upside down: m = −i ÷ o.' }]),
    sense: 'With one lens, a real image is always upside down, and a virtual one always upright.',
  }
}

function glasses(p: { text: string; far?: boolean; at: number }): Problem {
  const near = 0.25
  const a = p.far ? 0 : 1 / near
  const P = a - 1 / p.at
  const cm = p.at * 100
  return {
    text: p.text,
    have: p.far ? `sees clearly up to ${n3(cm)} cm` : `sees clearly from ${n3(cm)} cm on`,
    steps: [
      { title: 'Where is the object?', op: '1 ÷ o', gives: `1/o = ${n3(a)}`, work: p.far ? 'Far away, so 1/o = 1 ÷ ∞ = **0**' : 'At reading distance, 25 cm = 0.25 m, so 1/o = **4**', why: 'Glasses should make a certain thing clear. Ask what: something far away, or a page at 25 cm.', ask: ask('What is 1/o, with o in meters?', a) },
      { title: 'Where can the eye see?', op: '1 ÷ i', gives: `1/i = ${n3(-1 / p.at)}`, work: `The lens must put a virtual image where the eye can see it: i = −${n3(p.at)} m, so 1/i = **${n3(-1 / p.at)}**`, why: 'The image is on the same side as the object, so i is negative.', ask: ask('What is 1/i, with its sign?', -1 / p.at) },
      { title: 'Add them up', op: '1/o + 1/i', gives: `${n3(P)} D`, work: `P = 1/f = ${n3(a)} + ${paren(n3(-1 / p.at))} = **${n3(P)} D**`, why: 'Diopters are simply 1 ÷ f in meters.' },
    ],
    answer: ask('How strong must the lens be, in diopters, with its sign?', P, 'D', [...(p.far ? [] : [{ value: a + 1 / p.at, say: 'The image is virtual, so 1/i is negative.' }, { value: 1 / p.at, say: 'Count both: 1/o for the page and 1/i for the image.' }]), { value: p.far ? -1 / cm : 1 / 25 - 1 / cm, say: 'Diopters need meters, not centimeters.' }]),
    sense: p.far ? 'Nearsighted eyes need a diverging lens, so the answer must be negative.' : 'Farsighted eyes need a converging lens, so the answer must be positive.',
  }
}

export const LIGHT: Skill[] = [
  {
    id: 'decibels', code: '4D.1', lesson: '4D.1-2', title: 'From intensity to decibels', emoji: '🔊',
    spot: 'You get an intensity in W/m².',
    first: first(['Divide by 10⁻¹², the quietest sound', 'The log of that, times 10, is the answer.'], ['Take the log of the intensity', 'A log needs a plain number, so compare with the quietest sound first.'], ['Multiply the intensity by 10', 'The 10 comes after the log.'], ['Multiply by the area', 'That gives power in watts, not loudness.']),
    problems: [loud({ text: 'The intensity of a busy street', I: 1e-5 }), loud({ text: 'The intensity next to a jackhammer', I: 1e-2 }), loud({ text: 'The intensity in a library', I: 1e-8 }), loud({ text: 'The intensity of a lively talk', I: 2e-6, hint: true }), loud({ text: 'The intensity of a hair dryer at your ear', I: 1e-3 })],
  },
  {
    id: 'doppler', code: '4D.1', lesson: '4D.1-3', title: 'The siren that drives by', emoji: '🚑',
    spot: 'Something that makes a sound is moving.',
    first: first(['Decide whether it sounds higher or lower', 'That tells you which sign to use.'], ['Add the two speeds in any case', 'Closer and farther need different signs.'], ['Find the wavelength in water', 'The sound travels through air.'], ['Use v = f × λ and stop', 'That gives the wave of a source at rest.']),
    problems: [
      siren({ text: 'An ambulance with a 900 Hz siren drives toward you at 34 m/s. What do you hear?', f: 900, v: 34 }),
      siren({ text: 'A train with a 1,000 Hz whistle moves away from you at 60 m/s. What do you hear?', f: 1000, v: 60, away: true }),
      siren({ text: 'A car horn sounds at 640 Hz while the car drives toward you at 20 m/s. What do you hear?', f: 640, v: 20 }),
      siren({ text: 'A motorcycle with a 1,100 Hz whine rides away from you at 34 m/s. What do you hear?', f: 1100, v: 34, away: true }),
      siren({ text: 'A drone hums at 750 Hz and flies toward you at 40 m/s. What do you hear?', f: 750, v: 40 }),
    ],
  },
  {
    id: 'pipe-note', code: '4D.1', lesson: '4D.1-4', title: 'The note of a pipe', emoji: '🎷',
    spot: 'You get the length of a pipe, and whether its ends are open.',
    first: first(['See which ends are open and which are closed', 'That decides whether a half or a quarter of a wave fits.'], ['Divide 340 by the length', 'The wave is longer than the pipe.'], ['Find the volume of the pipe', 'Its width hardly matters. The length does.'], ['Find the decibels', 'That is loudness, not pitch.']),
    problems: [
      tube({ text: 'A pipe 0.85 m long is open at both ends. What is its lowest note?', L: 0.85, n: 1 }),
      tube({ text: 'A pipe 0.85 m long is closed at one end. What is its lowest note?', L: 0.85, n: 1, closed: true }),
      tube({ text: 'A flute-like pipe, open at both ends, is 0.5 m long. What is the frequency of its 2nd harmonic?', L: 0.5, n: 2 }),
      tube({ text: 'The ear canal is like a pipe 2.5 cm (0.025 m) long, closed by the eardrum. What is its lowest resonance?', L: 0.025, n: 1, closed: true }),
      tube({ text: 'A pipe 0.255 m long is closed at one end. What is the frequency of its 3rd harmonic?', L: 0.255, n: 3, closed: true }),
    ],
  },
  {
    id: 'double-slit', code: '4D.2', lesson: '4D.2-2', title: 'Bright lines from two slits', emoji: '🦓',
    spot: 'You get a wavelength, two slits and a screen.',
    first: first(['Put every length in meters', 'Then y = mλL ÷ d is one line.'], ['Divide the wavelength by the screen distance', 'The screen distance goes on top: farther away, wider pattern.'], ['Find the photon’s energy', 'This is about where the waves meet, not about energy.'], ['Find the focal length', 'There is no lens here.']),
    problems: [
      slits({ text: 'Light of 500 nm passes two slits 0.1 mm apart. The screen is 2 m away. How far from the middle is the first bright line?', nm: 500, L: 2, mm: 0.1, m: 1 }),
      slits({ text: 'Light of 600 nm passes two slits 0.2 mm apart. The screen is 1 m away. How far from the middle is the first bright line?', nm: 600, L: 1, mm: 0.2, m: 1 }),
      slits({ text: 'Light of 400 nm passes two slits 0.05 mm apart. The screen is 3 m away. How far from the middle is the first bright line?', nm: 400, L: 3, mm: 0.05, m: 1 }),
      slits({ text: 'A 650 nm laser shines on two slits 0.1 mm apart. The screen is 2 m away. How far from the middle is the **second** bright line?', nm: 650, L: 2, mm: 0.1, m: 2 }),
      slits({ text: 'Light of 500 nm passes two slits 0.25 mm apart. The screen is 1.5 m away. How far from the middle is the **third** bright line?', nm: 500, L: 1.5, mm: 0.25, m: 3 }),
    ],
  },
  {
    id: 'snell', code: '4D.4', lesson: '4D.4-2', title: 'Light that bends', emoji: '🥤',
    spot: 'Light crosses from one material into another.',
    first: first(['Decide which way it bends', 'Into a higher n it bends toward the normal. Then the numbers have to agree.'], ['Set the two angles equal', 'That is for a mirror.'], ['Subtract the two n', 'Snell’s law multiplies each n by its own sine.'], ['Find the focal length', 'A flat surface has no focal point.']),
    problems: [
      bend({ text: 'Light goes from air (n = 1) into glass (n = 1.5).', to: 'Glass', n1: 1, n2: 1.5, s: 0.6 }),
      bend({ text: 'Light goes from air (n = 1) into water (n = 1.33).', to: 'Water', n1: 1, n2: 1.33, s: 0.8 }),
      bend({ text: 'Light goes from air (n = 1) into diamond (n = 2.4).', to: 'Diamond', n1: 1, n2: 2.4, s: 0.6 }),
      bend({ text: 'Light goes from glass (n = 1.5) into air (n = 1).', to: 'Air', n1: 1.5, n2: 1, s: 0.4 }),
      bend({ text: 'Light goes from air (n = 1) into a plastic lens (n = 1.6).', to: 'Plastic', n1: 1, n2: 1.6, s: 0.8 }),
    ],
  },
  {
    id: 'thin-lens', code: '4D.4', lesson: '4D.4-3', title: 'Where does the lens put the image?', emoji: '🔍',
    spot: 'You get a focal length and an object distance.',
    first: first(['Give f its sign', 'Plus for converging, minus for diverging. The rest follows.'], ['Subtract f from o', 'The formula works with 1/f and 1/o.'], ['Decide that the image is upside down', 'Only a real one is. The sign will tell you.'], ['Find the index of refraction', 'It is already hidden in f.']),
    problems: [
      lens({ text: 'An object stands 30 cm in front of a converging lens with f = 10 cm. What is the magnification?', f: 10, o: 30 }),
      lens({ text: 'An object stands 15 cm in front of a converging lens with f = 10 cm. What is the magnification?', f: 10, o: 15 }),
      lens({ text: 'An object stands 20 cm in front of a diverging lens whose focal length is 20 cm. What is the magnification?', f: -20, o: 20 }),
      lens({ text: 'A stamp lies 10 cm behind a magnifying glass (converging, f = 20 cm). What is the magnification?', f: 20, o: 10 }),
      lens({ text: 'A slide stands 25 cm in front of a converging lens with f = 20 cm. What is the magnification?', f: 20, o: 25 }),
    ],
  },
  {
    id: 'glasses', code: '4D.4', lesson: '4D.4-5', title: 'Which glasses does the eye need?', emoji: '👓',
    spot: 'You get how far, or how near, an eye can see clearly.',
    first: first(['Ask what should become clear, and where', 'That is the object. The image goes where the eye can already see.'], ['Take 1 ÷ 25', 'Diopters need meters, and this may not be about reading at all.'], ['Take the length of the eyeball', 'You don’t need it. The lens only has to move the image.'], ['Choose a converging lens', 'That depends: nearsighted eyes need a diverging one.']),
    problems: [
      glasses({ text: 'A farsighted person can only see clearly from 100 cm on. What lens lets them read at 25 cm? (Ignore the gap between glasses and eye.)', at: 1 }),
      glasses({ text: 'A nearsighted person sees clearly only up to 50 cm. What lens makes things far away clear?', at: 0.5, far: true }),
      glasses({ text: 'A farsighted person can only see clearly from 50 cm on. What lens lets them read at 25 cm?', at: 0.5 }),
      glasses({ text: 'A nearsighted person sees clearly only up to 25 cm. What lens makes things far away clear?', at: 0.25, far: true }),
      glasses({ text: 'A farsighted person can only see clearly from 40 cm on. What lens lets them read at 25 cm?', at: 0.4 }),
    ],
  },
]
