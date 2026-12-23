import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { CircleLab, HandLab, IonTable, MagnetSteps, ParallelSteps, SelectorLab, WireLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4C.3 Magnetism: four lessons, in teaching order. */
export const magnetism: LearnSubtopic = {
  code: '4C.3',
  hook: 'A force that never speeds anything up, never slows it down, and yet weighs atoms and looks into your knee.',
  passages: [
    {
      id: 'spec',
      title: 'Weighing ions with a magnet',
      text: ['Ions of unknown kinds first fly through a selector. There, an electric field of 20,000 V/m and a magnetic field of 0.2 T act at a right angle to each other. Only ions that fly straight get through the hole behind it.', 'After that, they fly to the right into a second magnet with 0.5 T, whose field points into the screen. There they fly in a half circle until they hit a detector. Table 1 shows the radius for four ions.'],
      figure: () => h(IonTable),
    },
  ],
  lessons: [
    {
      id: '4C.3-1',
      title: 'Invisible loops',
      emoji: '🧲',
      blurb: 'What a magnetic field is and what makes it.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The accident in the lecture', emoji: '🧭', text: ['In 1820, Hans Christian Ørsted switched on a current during a lecture. A compass happened to lie next to the wire. The needle **turned**.', 'Until then, electricity and magnetism had been two different things. Since that day they are one. A current **is** a magnet.'] },
        { kind: 'animate', title: 'Lines without an end', visual: MagnetSteps, steps: ['Field lines leave the **north pole** and enter the **south pole**. Inside the magnet they run back. So they form **closed loops**.', 'Electric lines have a start and an end, because single charges exist. **Single magnetic poles** have never been found.', 'Around a straight current the lines are **circles**.'] },
        { kind: 'teach', title: 'The magnetic field B', text: ['**B** is an arrow: it has a size and a direction. Unit: **tesla (T)** = 1 N per ampere and meter.', '1 T = 10,000 **gauss**. The Earth has about 0.5 gauss, an MRI scanner 1.5 to 3 T.', '**It is made by moving charges:** currents in wires, and in iron the electrons, by their motion and their **spin**.', '**Drawing:** ⊙ comes toward you (the tip of an arrow), ⊗ goes away from you (its feathers).'], remember: 'Charge at rest: E. Charge in motion: E and B.' },
        { kind: 'explore', title: 'Next to a wire', text: 'Double the distance. Then double the current.', visual: () => h(WireLab) },
        { kind: 'teach', title: 'Right hand, number one', text: ['**Long straight wire: B = μ₀ I ÷ (2π r)**', 'With numbers: 2 × 10⁻⁷ × I ÷ r.', '**Direction:** point your right **thumb** along the current. Your **fingers** curl the way B goes.', '**A coil:** many loops add up. Curl your fingers with the current, and the thumb shows to its **north pole**.'], remember: 'Thumb = current, fingers = field.' },
        { kind: 'check', question: { id: '4C.3-1a', prompt: 'A wire carries current up the page. Where does the field point to the RIGHT of the wire?', options: ['Into the page', 'Out of the page', 'Up', 'To the right'], answer: 0, why: ['Thumb up: the fingers go in on the right side and come out on the left.', 'That is on the left side.', 'The field runs around the wire, not along it.', 'It never points away from the wire.'] } },
        { kind: 'match', title: 'E or B?', intro: 'Match each description with its field.', pairs: [['Lines start and end on charges', 'Electric field'], ['Lines are closed loops', 'Magnetic field'], ['Unit N/C', 'E'], ['Unit tesla', 'B']] },
        { kind: 'mnemonic', title: 'Dot and cross', phrase: 'An arrow flies at you: you see its TIP (dot). It flies away: you see its FEATHERS (cross)', parts: [{ cue: '⊙', means: 'Toward you' }, { cue: '⊗', means: 'Away from you' }], note: 'A classic picture, in our own words.' },
        { kind: 'check', question: { id: '4C.3-1b', prompt: 'Which of these does NOT create a magnetic field?', options: ['A proton at rest', 'A beam of electrons', 'A coil with current', 'A nerve signal'], answer: 0, why: ['Without motion there is only an electric field. (Its tiny spin magnetism is left aside.)', 'It is a current.', 'It is an electromagnet.', 'Moving ions create a tiny field. It can even be measured.'] } },
      ],
    },
    {
      id: '4C.3-2',
      title: 'A push from the side',
      emoji: '🖐️',
      blurb: 'The Lorentz force and its direction.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Lights in the north', emoji: '🌌', text: ['The Sun blows out a stream of charged particles. It would hurt us, but the Earth’s magnetic field turns the particles aside.', 'Some are led along the field lines to the poles. There they hit the air and make it glow green and red: the **northern lights**.', 'They come in at a slant, so they move in a **corkscrew**: circling around a field line and gliding along it at the same time.'] },
        { kind: 'teach', title: 'How strong?', text: ['**F = q × v × B × sin θ**', 'θ is the angle between motion and field.', '• **at rest:** no force', '• **along** the field: no force', '• **at 90°:** the largest force', 'An electric field pushes every charge. A magnetic field pushes only **moving** ones, and only **sideways**.'], remember: 'No motion, no magnetic force.' },
        { kind: 'teach', title: 'Which way?', text: ['The force is at a right angle to **v** and to **B**. The **right hand** shows it:', '**1.** Fingers straight along **v**.', '**2.** Turn the hand so that you can bend the fingers toward **B**.', '**3.** The **thumb** shows the force on a **plus** charge.', '**For a minus charge: turn it around.**', 'Other version, same result: thumb along v, fingers along B, and the **palm** pushes.'], remember: 'Electron? Flip it at the end.' },
        { kind: 'explore', title: 'Practice with your hand', text: 'First say the direction. Then check. Try the field “to the right” too.', visual: () => h(HandLab) },
        { kind: 'check', question: { id: '4C.3-2a', prompt: 'A proton moves up. The field points out of the screen. Where is it pushed?', options: ['To the right', 'To the left', 'Up', 'Into the screen'], answer: 0, why: ['Fingers up, bend them toward you, and the thumb points right.', 'That is for an electron.', 'Never along the motion.', 'Never along the field.'] } },
        { kind: 'teach', title: 'Both fields together', text: ['The full **Lorentz force**: **F = q E + q v × B**', '**Electric part:** along E, also on charges at rest. It **can** speed them up.', '**Magnetic part:** sideways, only on moving charges. It can **only steer**.'], remember: 'E is the engine. B is the steering wheel.' },
        { kind: 'mnemonic', title: 'Engine and wheel', phrase: 'E for Engine, B for Bend', parts: [{ cue: 'E', means: 'Changes the speed, does work' }, { cue: 'B', means: 'Changes the direction, does no work' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Pop what feels nothing', rounds: [{ target: 'feels NO force in a magnetic field', hits: ['Proton at rest', 'Neutron flying across', 'Electron flying along the field'], misses: ['Electron flying across', 'Na⁺ in flowing blood, across', 'α particle at 45°'], lesson: 'It needs a charge, motion, and an angle.' }] },
        { kind: 'check', question: { id: '4C.3-2b', prompt: 'A charge flies at 30° to the field. How large is the force, compared with 90°?', options: ['Half', 'A third', 'The same', 'Zero'], answer: 0, why: ['sin 30° = 0.5.', 'It is the sine that counts, not the angle.', 'It is largest at 90°.', 'Only at 0°.'] } },
      ],
    },
    {
      id: '4C.3-3',
      title: 'Going in circles',
      emoji: '🎠',
      blurb: 'Circular paths, and why B does no work.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'A dog on a leash', emoji: '🐕', text: ['A dog runs around you on a leash. The leash always pulls **toward you**, never forward or back. So the dog runs in a circle, always equally fast.', 'For a charge in a magnetic field, the force is the leash.'] },
        { kind: 'explore', title: 'Into the magnet', text: 'Compare proton and α. Then try the electron.', visual: () => h(CircleLab) },
        { kind: 'teach', title: 'The radius', text: ['The magnetic force is the force to the center:', 'q v B = m v² ÷ r', '**r = m v ÷ (q B)**', '• heavier or faster: **wider**', '• more charge or a stronger field: **tighter**', 'The time for one round, 2π m ÷ (q B), doesn’t depend on the speed. Fast ones run a longer way.'], remember: 'Momentum on top, magnet below.' },
        { kind: 'check', question: { id: '4C.3-3a', prompt: 'An electron and a proton enter a magnetic field at the same speed. How do their paths differ?', options: ['The electron bends the other way and much more sharply', 'The electron bends the same way, but less', 'Both make the same circle in opposite directions', 'Only the proton bends'], answer: 0, why: ['Opposite sign, and 1836 times less mass.', 'It is lighter, so it is easier to bend.', 'The forces are equally large, but not the masses.', 'Both have a charge and move.'] } },
        { kind: 'teach', title: 'No work, ever', text: ['Work needs a force **along** the path. The magnetic force always stands **across** it.', 'So **B never changes the speed or the kinetic energy**, however strong it is. The velocity does change, because its direction does.', 'If a question asks for the work of the magnetic force, the answer is **zero**. Many people fall into this trap.'], remember: 'B can turn you, but not tire you.' },
        { kind: 'teach', title: 'How to weigh a molecule', text: ['**Mass spectrometer:**', '**1.** Turn the molecules into **ions**.', '**2.** Speed them up with a voltage: q V = ½ m v².', '**3.** Bend them in a magnet.', '**4.** See where they land.', 'All had the same **voltage**? Then r grows with the **square root** of m ÷ q.', 'All have the same **speed**? Then r grows directly with **m ÷ q**.', 'So read closely what was the same.'], remember: 'Always m ÷ q, never m alone.' },
        { kind: 'mnemonic', title: 'The formula', phrase: 'r = “MoVe over, QueBec”: mv over qB', parts: [{ cue: 'MoVe', means: 'm × v on top' }, { cue: 'QueBec', means: 'q × B below' }], note: 'A play on a well-known saying, in our own words.' },
        { kind: 'match', title: 'What happens to r?', intro: 'Match each change with its effect on the radius.', pairs: [['Twice the speed', 'r doubles'], ['Three times the field', 'r falls to a third'], ['Minus instead of plus', 'Same r, other side'], ['Twice the mass and twice the charge', 'r is the same']] },
        { kind: 'check', question: { id: '4C.3-3b', prompt: 'Two isotopes, both +1, pass through the same VOLTAGE and then a magnet. One is 4 times as heavy. How do the radii compare?', options: ['The heavy one has twice the radius', 'Four times the radius', 'The same radius', 'Half the radius'], answer: 0, why: ['Four times the mass, half the speed: mv doubles.', 'That is so at the same speed.', 'The heavy one has more momentum.', 'The heavy one is harder to bend.'] } },
      ],
    },
    {
      id: '4C.3-4',
      title: 'Magnets at work',
      emoji: '🏥',
      blurb: 'Force on wires, velocity selector and MRI.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'What hums in your room', emoji: '🔊', text: ['A fan, an electric toothbrush, a loudspeaker: in each of them, a current flows through a wire in a magnetic field, and the wire is **pushed**.', 'It is the same force as on a single electron. Only that here billions of billions push together.'] },
        { kind: 'teach', title: 'Force on a wire', text: ['**F = I × L × B × sin θ**', 'L is the length inside the field. The direction comes from the right hand, with the **current** in place of v.', '**Example:** 30 A in 0.40 m of wire, at 50° to a field of 10⁻³ T:', '30 × 0.40 × 10⁻³ × 0.77 ≈ **9 × 10⁻³ N**'], remember: 'I × L takes the place of q × v.' },
        { kind: 'animate', title: 'Two wires side by side', visual: ParallelSteps, steps: ['Each wire lies in the field of the other one. **Same** direction: they **attract**.', '**Opposite** directions: they **repel**. Just the other way round from charges, where equal ones repel.'] },
        { kind: 'check', question: { id: '4C.3-4a', prompt: 'A wire lies exactly along the magnetic field and carries 10 A. How large is the force?', options: ['Zero', 'Largest', '10 N', 'It depends on the length'], answer: 0, why: ['θ = 0°, and sin 0° = 0.', 'That is at 90°.', 'Nothing points to this value.', 'Zero times any length is zero.'] } },
        { kind: 'explore', title: 'The bouncer at the door', text: 'Find the speed that gets through. Then change the electric field.', visual: () => h(SelectorLab) },
        { kind: 'teach', title: 'Velocity selector', text: ['An electric and a magnetic field, set so that they push **against** each other.', 'q E = q v B, so **v = E ÷ B**', 'Charge and mass cancel. Everyone with this speed passes. The fast ones feel more magnetic force, the slow ones less.', '**Where?** In front of a mass spectrometer. And blood flow can be measured with the same idea.'], remember: 'Straight through means: forces equal.' },
        { kind: 'teach', title: 'Magnets in the hospital', text: ['**MRI:** a strong magnet lines up the tiny magnets of the **hydrogen nuclei** in your body, a bit more one way than the other. Radio waves tip them over. When they swing back, they send out a signal. No X-rays are needed.', '**Why no metal?** Iron is pulled in like a bullet.', 'The same principle is used for **NMR** in the laboratory (4D.3).'] },
        { kind: 'match', title: 'Which formula?', intro: 'Match each situation with its formula.', pairs: [['Force on a flying charge', 'q v B sin θ'], ['Force on a wire', 'I L B sin θ'], ['Radius of the circle', 'm v ÷ q B'], ['Speed that passes the selector', 'E ÷ B']] },
        { kind: 'mnemonic', title: 'Wires are friendly', phrase: 'Currents that go the same way, stay', parts: [{ cue: 'Same way', means: 'They attract' }, { cue: 'Opposite ways', means: 'They repel' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4C.3-4b', prompt: 'A selector has E = 6000 V/m and B = 0.03 T. Which speed passes?', options: ['2 × 10⁵ m/s', '180 m/s', '5 × 10⁻⁶ m/s', '2 × 10³ m/s'], answer: 0, why: ['6000 ÷ 0.03.', 'Divide, don’t multiply.', 'That is upside down.', 'Check the decimal point.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Magnetism', sources: [], note: 'Made by moving charges, felt by moving charges.' },
    { id: 1, parent: 0, label: 'Field B', sources: [], note: 'Closed loops. Tesla.' },
    { id: 2, parent: 1, label: 'Around a wire', sources: [], note: 'Circles. 1 ÷ r.' },
    { id: 3, parent: 0, label: 'Force', sources: [], note: 'q v B sin θ, sideways.' },
    { id: 4, parent: 3, label: 'Right hand', sources: [], note: 'For plus charges. Flip for minus.' },
    { id: 5, parent: 0, label: 'Circles', sources: [], note: 'r = mv ÷ qB. No work.' },
    { id: 6, parent: 5, label: 'Mass spectrometer', sources: [], note: 'Sorts by m ÷ q.' },
    { id: 7, parent: 0, label: 'Uses', sources: [], note: 'Motors, selector, MRI.' },
  ],
  connections: [
    { code: '4C.1', label: 'Electrostatics', why: 'The other half of the Lorentz force.' },
    { code: '4C.2', label: 'Circuits', why: 'Currents make the field.' },
    { code: '4E.1', label: 'Mass spectrometer', why: 'Isotopes sorted by a magnet.' },
    { code: '4D.3', label: 'NMR', why: 'Nuclei as tiny magnets.' },
    { code: '4A.2', label: 'Forces', why: 'Motion on a circle needs a force to the center.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4C.', 'Scope and key rules follow a point list made from your books: McGraw-Hill Chemical and Physical Foundations pp. 67–71 and your Electrostatics and Circuits question set. The finished lessons were compared with them, and every answer key was worked by hand.', 'Ørsted, the northern lights, forces between parallel wires, the velocity selector and MRI are general reference knowledge, because no readable book covers them.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS, except where one is marked as a classic. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
