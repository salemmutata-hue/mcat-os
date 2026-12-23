import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BeatLab, BobLab, LegTable, MediumSteps, PhaseLab, WaveLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4A.6 Periodic motion: four lessons, in teaching order. */
export const waves: LearnSubtopic = {
  code: '4A.6',
  hook: 'Your heart, your voice and the light in your eyes have one thing in common: they repeat.',
  passages: [
    {
      id: 'legs',
      title: 'Legs that walk by themselves',
      text: ['When you walk at ease, your leg swings forward almost by itself, like a pendulum. Builders of artificial legs make use of this. A leg whose own beat fits the walker saves strength.', 'In a test, light artificial legs with a weight at the end are pushed a little and then swing freely from the hip. Their period is measured (Table 1). Treat them as simple pendulums, with g = 10 m/s².'],
      figure: () => h(LegTable),
    },
  ],
  lessons: [
    {
      id: '4A.6-1',
      title: 'Back and forth',
      emoji: '🪀',
      blurb: 'Amplitude, period, frequency.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The slinky toy', emoji: '🪀', text: ['A toy bat hangs from a spring above a baby’s bed. One tug, and it goes down, up, down, up. Always in the same beat, even when it swings less and less.', 'Two things take turns here: the **spring** pulls it back to the middle, and its own **inertia** carries it past.'] },
        { kind: 'explore', title: 'Watch it swing', text: 'Where is the velocity arrow longest? Where is the force arrow longest?', visual: () => h(BobLab) },
        { kind: 'teach', title: 'Four words', text: ['• **Amplitude A:** from the **middle** to the end. Not from end to end!', '• **Period T:** the time for one full back **and** forth, in s', '• **Frequency f:** how many of them per second, in **hertz**', '**f = 1 ÷ T**', '• **Angular frequency:** ω = 2πf, in rad/s. It appears in x = A cos(ωt).', '**Example:** x = 0.4 cos(10t). Amplitude 0.4 m, ω = 10, so f = 10 ÷ 6.28 = **1.6 Hz**.'], remember: 'Long period, low frequency.' },
        { kind: 'check', question: { id: '4A.6-1a', prompt: 'A heart beats 75 times a minute. What are frequency and period?', options: ['1.25 Hz and 0.8 s', '75 Hz and 0.013 s', '0.8 Hz and 1.25 s', '1.25 Hz and 1.25 s'], answer: 0, why: ['75 ÷ 60 s = 1.25 Hz, 1 ÷ 1.25 = 0.8 s.', 'Hertz is per SECOND.', 'You have swapped them.', 'T is 1 ÷ f.'] } },
        { kind: 'teach', title: 'Middle and ends', text: ['**In the middle:** net force 0, acceleration 0, speed **greatest**. All energy is motion.', '**At the ends:** speed 0, force and acceleration **greatest**. All energy sits in the spring.', 'The force always points **back to the middle** and grows with the distance: F = −kx. Motion like this is called **simple harmonic**. Small swings of a pendulum are too.', 'And if the spring **hangs**? Then gravity only shifts the middle downward. Measure x from this new middle, and all the rules stay the same.', 'Energy: ½kA² in total. Twice the amplitude, **four times** the energy.'], remember: 'Middle: fast, no force. Ends: still, full force.' },
        { kind: 'match', title: 'Middle or end?', intro: 'Match quantity and place.', pairs: [['Greatest speed', 'Middle'], ['Greatest acceleration', 'Both ends'], ['Same everywhere', 'Total energy (no friction)']] },
        { kind: 'mnemonic', title: 'Force and speed', phrase: 'The middle is Speedy, the ends are Strained', parts: [{ cue: 'Speedy', means: 'v greatest, a = 0' }, { cue: 'Strained', means: 'v = 0, force and spring energy greatest' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4A.6-1b', prompt: 'A block on a spring slides on a smooth table. It passes the middle moving to the right. What is its acceleration at that moment?', options: ['Zero', 'Greatest, to the right', 'Greatest, to the left', 'It equals its velocity'], answer: 0, why: ['No stretch, no force. Its inertia carries it on.', 'There is no force in the middle.', 'That is at the right end.', 'Two different quantities.'] } },
      ],
    },
    {
      id: '4A.6-2',
      title: 'What sets the beat',
      emoji: '🕰️',
      blurb: 'Pendulums and springs.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The lamp in the cathedral', emoji: '⛪', text: ['It is said that young Galileo once sat in the cathedral of Pisa and watched a lamp swing. He timed it with his own **pulse**. Whether it swung far or only a little, one swing took the same time.', 'Clocks ran on this discovery for 300 years.'] },
        { kind: 'explore', title: 'Find what counts', text: 'Change one thing at a time. Which sliders change T, and which do nothing?', visual: () => h(BeatLab) },
        { kind: 'teach', title: 'Two formulas', text: ['**Pendulum** (small swings): **T = 2π√(L/g)**', '• counts: **length** and **g**', '• doesn’t: mass, amplitude', '**Mass on a spring:** **T = 2π√(m/k)**', '• counts: **mass** and **stiffness**', '• doesn’t: g, amplitude', '**Always the root!** Four times the length, twice the period.', 'The **string** of a pendulum is under the most tension at the lowest point: there it must carry the weight and also bend the path upward.', '**Example:** a pendulum of 1 m: 2 × 3.14 × √0.1 ≈ **2.0 s**.', 'Why doesn’t mass count for a pendulum? As in free fall: twice as heavy means twice the pull AND twice the inertia.'], remember: 'Pendulum: L and g. Spring: m and k.' },
        { kind: 'check', question: { id: '4A.6-2a', prompt: 'A pendulum clock and a clock with a mass on a spring travel to the moon. Which one still keeps time?', options: ['The one with the spring', 'The pendulum clock', 'Both', 'Neither'], answer: 0, why: ['g isn’t in √(m/k).', 'With less g it swings more slowly.', 'The pendulum clock runs slow.', 'The spring doesn’t notice.'] } },
        { kind: 'teach', title: 'Why the amplitude doesn’t matter', text: ['If it swings **farther**, the way is longer. But the force pulls back harder, so it is **faster**. Both cancel exactly.', 'For a pendulum this only holds for **small** angles (up to about 15°).', 'A swing on the playground: pump in **its own beat** and it goes higher and higher. This is **resonance**. You meet it again with sound (4D.1).'], remember: 'Farther, but faster.' },
        { kind: 'mnemonic', title: 'Who counts?', phrase: 'Pendulums are Long and Grave, springs are Massive and Keen', parts: [{ cue: 'Long, Grave', means: '√(L/g)' }, { cue: 'Massive, Keen', means: '√(m/k)' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What does T do?', intro: 'Match change and period.', pairs: [['Pendulum 4 times as long', 'Doubles'], ['Spring 4 times as stiff', 'Halves'], ['Pendulum with twice the mass', 'Stays'], ['Block 9 times as heavy, on a spring', 'Triples']] },
        { kind: 'check', question: { id: '4A.6-2b', prompt: 'A clock with a pendulum runs too slowly. What do you do?', options: ['Shorten the pendulum', 'Lengthen the pendulum', 'Hang on a heavier weight', 'Push it harder'], answer: 0, why: ['Shorter L, shorter T, more beats per hour.', 'Then it runs even more slowly.', 'The mass doesn’t count.', 'The amplitude doesn’t count.'] } },
      ],
    },
    {
      id: '4A.6-3',
      title: 'Waves carry energy',
      emoji: '🌊',
      blurb: 'Two kinds of wave, and v = fλ.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The wave in the stadium', emoji: '🏟️', text: ['Everyone jumps up and sits down again. The wave races around the whole stadium. But **nobody has left their seat**.', 'That is the secret of all waves: the **energy** travels, the **matter** stays.'] },
        { kind: 'explore', title: 'Follow the big dot', text: 'Switch between transverse and longitudinal. Which way does the dot swing, compared with the wave?', visual: () => h(WaveLab) },
        { kind: 'teach', title: 'Across or along', text: ['**Transverse:** swings **across** the direction of travel', '• waves on a rope, all **light**', '• crests and troughs', '**Longitudinal:** swings **along** the direction of travel', '• **sound**, a slinky pushed and pulled', '• **compressions** (dense) and **rarefactions** (thin)', '**Wavelength λ:** from crest to crest, or from compression to compression.', 'Mechanical waves need a **medium**. Light doesn’t, it also crosses empty space.'], remember: 'Sound pushes, light sways.' },
        { kind: 'teach', title: 'The wave formula', text: ['**v = f × λ**', 'In one period the wave moves on by exactly one wavelength. That is all it says.', '**Who decides what?**', '• the **source** sets the **frequency**', '• the **medium** sets the **speed**', '• the **wavelength** follows: λ = v ÷ f', '**Rope:** more tension, faster. Thicker rope, slower.', '**Example:** 440 Hz in air (344 m/s): λ = **0.78 m**.'], remember: 'Source: f. Medium: v. Then λ.' },
        { kind: 'check', question: { id: '4A.6-3a', prompt: 'High and low notes start at the same moment on a far stage. Which reach you first?', options: ['Both together', 'The high ones', 'The low ones', 'The louder ones'], answer: 0, why: ['The same air, so the same speed. Otherwise music would fall apart.', 'They have shorter waves, not faster ones.', 'They have longer waves, not faster ones.', 'Amplitude doesn’t change the speed.'] } },
        { kind: 'animate', title: 'Into a new medium', visual: MediumSteps, steps: ['Your hand moves **twice per second**. That is the frequency.', 'The thin rope carries the wave with 4 m/s. λ = 4 ÷ 2 = **2 m**.', 'In the thick rope the wave is slower. But as many waves must arrive as leave: **f stays**. So λ shrinks to **1 m**.'] },
        { kind: 'mnemonic', title: 'New medium', phrase: 'Frequency is Faithful', parts: [{ cue: 'Faithful', means: 'f never changes at a boundary' }, { cue: 'The others', means: 'v and λ change together, by the same factor' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop the right waves', rounds: [{ target: 'LONGITUDINAL', hits: ['Sound', 'Ultrasound', 'Pushed slinky'], misses: ['Light', 'X-rays', 'Guitar string'], lesson: 'The string itself swings across. The sound it makes in the air runs along.' }] },
        { kind: 'check', question: { id: '4A.6-3b', prompt: 'Light enters glass and slows to two thirds. What happens to its wavelength?', options: ['It shrinks to two thirds', 'It grows by half', 'It stays the same', 'It depends on the brightness'], answer: 0, why: ['f stays, so λ follows v.', 'It follows v downward.', 'That is the frequency.', 'Brightness is amplitude.'] } },
      ],
    },
    {
      id: '4A.6-4',
      title: 'In step, out of step',
      emoji: '🎧',
      blurb: 'Phase, and waves that add up.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Silence from noise', emoji: '🎧', text: ['You sit in a plane. The engine drones. You switch on your headphones, and suddenly it is quiet. But they don’t block the noise. They make **more sound**!', 'Exactly the same wave, only **turned upside down**. Crest meets trough, and the two cancel.'] },
        { kind: 'explore', title: 'Shift the second wave', text: 'Find the silence. Then find the loudest spot. What if one wave is weaker?', visual: () => h(PhaseLab) },
        { kind: 'teach', title: 'Phase', text: ['The **phase** says **where in its cycle** a wave is. One full cycle = **360°** = one wavelength.', '• **0° or 360°:** in step. Amplitudes **add**. (constructive)', '• **180°:** half a wavelength apart. Amplitudes **subtract**. (destructive)', '• between: something in between', 'Waves pass **through** each other. They add only while they meet, and run on unharmed.', '**Example:** amplitudes 5 and 3: at most **8**, at least **2**.'], remember: 'Whole wavelength: add. Half: subtract.' },
        { kind: 'check', question: { id: '4A.6-4a', prompt: 'Two waves with amplitudes of 6 cm and 4 cm meet 180° out of step. What is the amplitude there?', options: ['2 cm', '10 cm', '0 cm', '5 cm'], answer: 0, why: ['6 − 4.', 'That is in step.', 'Only if both were equal.', 'It isn’t an average.'] } },
        { kind: 'teach', title: 'How strong is a wave?', text: ['Its **energy** goes with the **square of the amplitude**. Twice the amplitude, **four** times the energy.', '• sound: amplitude = **loudness**, frequency = **pitch**', '• light: amplitude = **brightness**, frequency = **color**', 'The two are independent. A deep note can be loud or soft.', 'One important exception for later: for a single **light particle** (photon) the energy depends on the **frequency**, not on the brightness (4E.3).'], remember: 'Amplitude: how strong. Frequency: which one.' },
        { kind: 'mnemonic', title: 'Adding waves', phrase: 'WHOLE makes more, HALF makes hush', parts: [{ cue: 'Whole', means: '0, 1, 2 … wavelengths apart: constructive' }, { cue: 'Half', means: '½, 1½ … wavelengths apart: destructive' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What do you notice?', intro: 'Match change and effect.', pairs: [['Sound, more amplitude', 'Louder'], ['Sound, more frequency', 'Higher'], ['Light, more amplitude', 'Brighter'], ['Light, more frequency', 'Toward violet']] },
        { kind: 'check', question: { id: '4A.6-4b', prompt: 'Two loudspeakers play the same note of 1 m wavelength in step. You stand 3.0 m from one and 4.5 m from the other. What do you hear there?', options: ['It is especially quiet', 'It is especially loud', 'The note is lower', 'The note is higher'], answer: 0, why: ['The paths differ by 1½ wavelengths: crest meets trough.', 'For that the difference would have to be a whole number of wavelengths.', 'The frequency doesn’t change.', 'The frequency doesn’t change.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Periodic motion', sources: [], note: 'It repeats.' },
    { id: 1, parent: 0, label: 'Swinging', sources: [], note: 'Amplitude, period, f = 1/T.' },
    { id: 2, parent: 1, label: 'Pendulum', sources: [], note: '2π√(L/g). Not the mass.' },
    { id: 3, parent: 1, label: 'Spring', sources: [], note: '2π√(m/k). Not g.' },
    { id: 4, parent: 0, label: 'Waves', sources: [], note: 'Energy travels, matter stays.' },
    { id: 5, parent: 4, label: 'Transverse', sources: [], note: 'Across: rope, light.' },
    { id: 6, parent: 4, label: 'Longitudinal', sources: [], note: 'Along: sound.' },
    { id: 7, parent: 4, label: 'v = fλ', sources: [], note: 'Source f, medium v.' },
    { id: 8, parent: 0, label: 'Phase', sources: [], note: 'In step add, half apart subtract.' },
  ],
  connections: [
    { code: '4A.5', label: 'Energy', why: 'KE and PE take turns.' },
    { code: '4D.1', label: 'Sound', why: 'The longitudinal wave you hear.' },
    { code: '4D.2', label: 'Light', why: 'The transverse wave you see.' },
    { code: '4D.3', label: 'Absorption spectra', why: 'Bonds swing like springs.' },
    { code: '4E.3', label: 'Electronic structure', why: 'Frequency sets the energy of a photon.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4A.', 'Scope and key rules on waves follow a point list made from your Light and Sound question set, McGraw-Hill Chemical and Physical Foundations pp. 85–89 and McGraw-Hill 500 Physics. No readable chapter on swinging bodies was found in your books, so the spring and pendulum rules were checked against OpenStax College Physics 2e, chapter 16, a free online textbook. The finished lessons were compared with these sources, and every answer key was worked by hand.', 'Galileo’s lamp, resonance on a swing, noise-canceling headphones and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. Lessons and questions use g = 10 m/s². The numbers are checked by automated tests.'],
}
