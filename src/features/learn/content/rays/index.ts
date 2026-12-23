import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BounceLab, EyeLab, EyeTable, ImageLab, PrismSteps, ScopeSteps, SnellLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4D.4 Geometrical optics: five lessons, in teaching order. */
export const rays: LearnSubtopic = {
  code: '4D.4',
  hook: 'Two rules, how light bounces and how it bends, explain mirrors, diamonds, glasses and your eye.',
  passages: [
    {
      id: 'eyes',
      title: 'Three people at the eye doctor’s',
      text: ['Three people move a page of print slowly away from their eyes. They say when it gets sharp and when it gets blurry again (Table 1). Treat glasses as thin lenses that sit right at the eye. For comfortable reading, the page should be at 0.25 m.'],
      figure: () => h(EyeTable),
    },
  ],
  lessons: [
    {
      id: '4D.4-1',
      title: 'Light bounces',
      emoji: '🪞',
      blurb: 'Reflection and the flat mirror.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The person behind the glass', emoji: '🪞', text: ['A cat sees itself in the mirror and runs **behind** it to look. Nobody there.', 'The cat has a point: the light looks **exactly** as if someone stood back there. But behind the mirror it’s dark. That’s what we call a **virtual** image.'] },
        { kind: 'explore', title: 'In and out', text: 'Change the angle.', visual: () => h(BounceLab) },
        { kind: 'teach', title: 'The flat mirror', text: ['**Angle in = angle out**, both measured from the **normal**.', 'The image is **virtual, upright, same size**, and **as far behind** the mirror as you are in front of it.', 'To see yourself whole, you need a mirror **half your height**. Stepping back changes nothing.', '**Rough** surfaces (paper) obey the same rule at every tiny spot, so the light goes everywhere: **diffuse**.'], remember: 'Normal means perpendicular. Not “ordinary”.' },
        { kind: 'mnemonic', title: 'From where to measure', phrase: 'Normal people measure from the normal', parts: [{ cue: 'the normal', means: 'The upright line on the surface' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.4-1a', prompt: 'You stand 2 m before a mirror and walk 0.5 m toward it. How far apart are you and your image now?', options: ['3 m', '1.5 m', '3.5 m', '4 m'], answer: 0, why: ['1.5 m on each side.', 'That’s to the mirror.', 'The image comes along.', 'That was before.'] } },
      ],
    },
    {
      id: '4D.4-2',
      title: 'Light bends',
      emoji: '💎',
      blurb: 'Snell, prisms and light that can’t get out.',
      covers: [1, 2, 3],
      slides: [
        { kind: 'story', title: 'The lifeguard', emoji: '🏊', text: ['Someone shouts for help in the lake. The lifeguard doesn’t run in a straight line. They run farther on the **sand**, where they’re fast, and swim a shorter stretch.', 'Light does the same: it takes the **fastest** way, not the shortest. That’s why it has a bend at the water’s surface.'] },
        { kind: 'explore', title: 'Play with materials', text: 'First water to air. At what angle does no more light get out?', visual: () => h(SnellLab) },
        { kind: 'teach', title: 'Snell’s law', text: ['**n = c ÷ v**. Always 1 or more. Big n = slow light.', '**n₁ sin θ₁ = n₂ sin θ₂**', 'Into **higher** n: **toward** the normal. Into **lower** n: **away**.', 'Inside, v and λ shrink. **f stays**, and with it the color.', '**Example:** air to water at 30°: sin θ = 0.5 ÷ 1.33 = 0.38, so **22°**.'], remember: 'Slower: closer to the normal.' },
        { kind: 'teach', title: 'Caught inside', text: ['From higher to lower n, the ray bends away. At the **critical angle** it runs along the surface: **sin θc = n₂ ÷ n₁**.', 'Beyond that: **total internal reflection**. Water to air 49°, glass to air 42°, diamond 24°.', 'A diamond’s small critical angle traps light and lets it bounce about. That’s why it **sparkles**. **Glass fibers** carry light around corners, in internet cables and endoscopes.'], remember: 'Only from slow to fast.' },
        { kind: 'animate', title: 'Unpacking white', visual: PrismSteps, steps: ['White light holds all colors.', 'At the first side it slows down and bends.', '**Dispersion:** n is a bit greater for short waves. So violet bends more.', 'At the second side again. Rain drops do this too: **rainbow**.'] },
        { kind: 'mnemonic', title: 'Direction of the bend', phrase: 'FST: Fast to Slow, Toward. SFA: Slow to Fast, Away', parts: [{ cue: 'FST', means: 'Into higher n: toward the normal' }, { cue: 'SFA', means: 'Into lower n: away from it' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '4D.4-2a', prompt: 'You spear a fish from a boat. Where should you aim?', options: ['Below where you see it', 'Right at it', 'Above where you see it', 'Behind it'], answer: 0, why: ['Refraction makes it look shallower than it is.', 'It isn’t there.', 'Even more wrong.', 'Depth is the problem.'] } },
        { kind: 'check', question: { id: '4D.4-2b', prompt: 'Light of 600 nm enters glass, n = 1.5. Wavelength and color inside?', options: ['400 nm, still orange', '400 nm, now violet', '900 nm, still orange', '600 nm, still orange'], answer: 0, why: ['λ/n. The color goes with f.', 'f hasn’t changed.', 'It gets shorter.', 'The speed changed, so λ does.'] } },
      ],
    },
    {
      id: '4D.4-3',
      title: 'Lenses draw pictures',
      emoji: '🔍',
      blurb: 'Rays, real and virtual, one equation.',
      covers: [7, 8, 9, 10],
      slides: [
        { kind: 'story', title: 'The upside-down window', emoji: '🔍', text: ['Hold a magnifying glass at arm’s length and look through it at the window: small and **upside down**. Bring it close to a book: big and **upright**.', 'The same glass! What changed is only the **distance**.'] },
        { kind: 'explore', title: 'Move the arrow', text: 'Go slowly past 2f and f. Where does everything flip?', visual: () => h(ImageLab), lab: { id: 'lenses-mirrors', label: 'Lenses and mirrors in the Science Lab' } },
        { kind: 'teach', title: 'The three rays', text: ['**Parallel** to the axis: then through **f**.', 'Through **f**: then **parallel**.', 'Through the **center**: **straight on**.', 'Where they cross is the image. If they only seem to come from one point, it’s **virtual**.'], remember: 'Two rays are enough. The third checks.' },
        { kind: 'teach', title: 'One equation', text: ['**1/f = 1/o + 1/i** and **m = −i ÷ o**', '**f:** converging +, diverging −. **i:** real +, virtual −. **m:** upright +, upside down −.', '**Example:** f = −45 cm, o = 15 cm: 1/i = −1/45 − 1/15 = −4/45. **i = −11.25 cm**, m = **+0.75**. Virtual, upright, smaller.', 'The AAMC writes p for o and q for i. Same thing.'], remember: 'First the sign of f. Then calculate.' },
        { kind: 'match', title: 'Converging lens', intro: 'Where does the object stand?', pairs: [['Smaller, upside down', 'Beyond 2f'], ['Same size, upside down', 'At 2f'], ['Bigger, upside down', 'Between f and 2f'], ['Bigger, upright', 'Inside f']] },
        { kind: 'mnemonic', title: 'UV, no IR', phrase: 'UV, No IR', parts: [{ cue: 'UV', means: 'Upright is Virtual' }, { cue: 'No', means: 'No image with the object at f' }, { cue: 'IR', means: 'Inverted is Real' }], note: 'A classic memory line. For a single lens or mirror.' },
        { kind: 'check', question: { id: '4D.4-3a', prompt: 'You cover the lower half of a lens with your hand. The image on the screen', options: ['stays whole but gets dimmer', 'loses its lower half', 'loses its upper half', 'disappears'], answer: 0, why: ['Every part of the lens draws the whole image.', 'Every point still gets rays through the other half.', 'Same reason.', 'Half the light is still there.'] } },
        { kind: 'check', question: { id: '4D.4-3b', prompt: 'A diverging lens. Can it ever make a bigger image of a real object?', options: ['No: always virtual, upright, smaller', 'Yes, inside f', 'Yes, beyond 2f', 'Yes, but upside down'], answer: 0, why: ['Move the arrow and see.', 'That’s the converging lens.', 'No.', 'Never.'] } },
      ],
    },
    {
      id: '4D.4-4',
      title: 'The spoon',
      emoji: '🥄',
      blurb: 'Curved mirrors follow the same equation.',
      covers: [4, 5, 6, 7],
      slides: [
        { kind: 'story', title: 'Breakfast physics', emoji: '🥄', text: ['Look into the **inside** of a spoon: you’re upside down. Turn it over: upright, with a giant nose.', 'You’ve just tested a **concave** and a **convex** mirror. And you know them both already: they do what the two lenses do.'] },
        { kind: 'explore', title: 'Mirror, mirror', text: 'Same arrow, but now the light turns back.', visual: () => h(ImageLab, { mirror: true }) },
        { kind: 'teach', title: 'What’s the same, what’s new', text: ['**Center of curvature C:** the middle of the sphere, at a distance **R**. **f = R ÷ 2.**', '**Concave** converges (f +), like a convex lens. **Convex** diverges (f −), like a concave lens.', 'Same equation, same signs.', '**New:** the **real** side is **in front**. That’s where the light goes. **Behind** is virtual.'], remember: 'Real is where the light really goes.' },
        { kind: 'teach', title: 'Worked through', text: ['Concave, **R = 10 cm**, object at 6 cm. **f = 5 cm.**', '1/i = 1/5 − 1/6 = 1/30. **i = +30 cm:** in front, real.', 'm = −30/6 = **−5**: upside down, five times as big.', 'At 3 cm (inside f): 1/i = 1/5 − 1/3 = −2/15. i = −7.5 cm, m = +2.5: a **makeup mirror**.'], remember: 'Halve R first.' },
        { kind: 'mnemonic', title: 'Concave', phrase: 'A cave gathers, a bulge scatters', parts: [{ cue: 'cave', means: 'Concave mirror: converges' }, { cue: 'bulge', means: 'Convex mirror: diverges, wide view' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Converging or not?', rounds: [{ target: 'Tap everything with a POSITIVE focal length', hits: ['Concave mirror', 'Convex lens', 'Magnifying glass', 'Makeup mirror'], misses: ['Convex mirror', 'Concave lens', 'Car side mirror (convex)'], lesson: 'Converging = plus. With mirrors and lenses the shape is swapped.' }] },
        { kind: 'check', question: { id: '4D.4-4a', prompt: 'A dentist wants an upright, enlarged picture of a tooth. Which mirror and where?', options: ['Concave, closer than f', 'Concave, beyond 2f', 'Convex, closer than f', 'Plane, very close'], answer: 0, why: ['Virtual, upright, bigger.', 'Upside down and smaller.', 'Always smaller.', 'Same size.'] } },
      ],
    },
    {
      id: '4D.4-5',
      title: 'Your eye and its helpers',
      emoji: '👓',
      blurb: 'Diopters, glasses, lens pairs, flaws, microscopes.',
      covers: [11, 12, 13, 14],
      slides: [
        { kind: 'story', title: 'The monk’s stones', emoji: '👓', text: ['Around 1290 in Italy: a copyist of fifty can no longer read their own writing. Then someone puts two polished glass discs before their eyes.', 'Twenty more years of work, thanks to a few **diopters**.'] },
        { kind: 'explore', title: 'Be the eye doctor', text: 'Choose an eye. Find the glasses that make it sharp.', visual: () => h(EyeLab) },
        { kind: 'teach', title: 'The eye in numbers', text: ['The **cornea** bends most, because n jumps most there. The **lens** does the fine tuning (accommodation).', 'The image on the retina is **real, upside down, smaller**.', '**Nearsighted (myopia):** meets **in front**. **Minus**, diverging.', '**Farsighted (hyperopia):** meets **behind**. **Plus**, converging.'], remember: 'Name = what works. Nearsighted sees near.' },
        { kind: 'teach', title: 'Strength and lens pairs', text: ['**S = 1 ÷ f**, with f in **meters**. Unit: **diopter**.', '**Touching** lenses: **add strengths**. Eye 60 D and glasses −2 D: 58 D.', '**In a row:** the image of the first is the **object** of the second. **Multiply** the magnifications.'], remember: 'Touching: plus. In a row: times.' },
        { kind: 'animate', title: 'Inside a microscope', visual: ScopeSteps, steps: ['A strong lens near the object (short f), and one near your eye.', 'The object lies just outside f of the **objective**. Its image: real, big, upside down.', 'It falls just inside f of the **eyepiece**.', 'So you see a huge **virtual** one. Total: **m₁ × m₂**. A **telescope** has a long f objective: magnification = −f objective ÷ f eyepiece.'] },
        { kind: 'teach', title: 'No lens is perfect', text: ['**Spherical aberration:** rays at the edge meet elsewhere than rays at the center. Blurry. Remedy: block the edge.', '**Chromatic aberration:** violet bends more than red, so every color has its own f. Colored fringes. Remedy: combine two kinds of glass.', '**Mirrors** have no chromatic aberration. That’s why big telescopes use them.'], remember: 'Spherical: shape. Chromatic: color.' },
        { kind: 'mnemonic', title: 'Glasses', phrase: 'Myopia: minus. Hyperopia: help it converge', parts: [{ cue: 'Myopia: minus', means: 'Diverging lens' }, { cue: 'help it converge', means: 'Plus, converging lens' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.4-5a', prompt: 'A microscope: objective m = −40, eyepiece m = +10. How do you see the cell?', options: ['400 times as big, upside down', '400 times as big, upright', '30 times as big, upside down', '50 times as big, upright'], answer: 0, why: ['−40 × 10.', 'The sign counts.', 'They’re multiplied.', 'They’re multiplied.'] } },
        { kind: 'check', question: { id: '4D.4-5b', prompt: 'Eyes at 45 D focus on a retina 2.5 cm away. How far away is what they see sharply?', options: ['0.20 m', '5 m', '0.022 m', 'Infinitely far'], answer: 0, why: ['1/o = 45 − 1/0.025 = 45 − 40 = 5 D.', 'That’s the 5 D, not 1/5.', 'That’s f of the eye.', 'For that 40 D is needed.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Rays of light', sources: [], note: 'Bounce or bend.' },
    { id: 1, parent: 0, label: 'Reflection', sources: [], note: 'In = out, from the normal.' },
    { id: 2, parent: 0, label: 'Refraction', sources: [], note: 'n₁ sin θ₁ = n₂ sin θ₂.' },
    { id: 3, parent: 2, label: 'Total reflection', sources: [], note: 'Higher to lower n, above θc.' },
    { id: 4, parent: 2, label: 'Dispersion', sources: [], note: 'Violet bends most.' },
    { id: 5, parent: 0, label: 'Images', sources: [], note: '1/f = 1/o + 1/i, m = −i/o.' },
    { id: 6, parent: 5, label: 'Lenses', sources: [], note: 'Convex converges.' },
    { id: 7, parent: 5, label: 'Mirrors', sources: [], note: 'Concave converges, f = R/2.' },
    { id: 8, parent: 5, label: 'The eye', sources: [], note: 'Minus for near-, plus for farsighted.' },
  ],
  connections: [
    { code: '6A.2', label: 'Vision', why: 'What the retina does with the image.' },
    { code: '4D.2', label: 'Light as a wave', why: 'Why light slows down and what color is.' },
    { code: '4D.1', label: 'Sound', why: 'The same rule: the medium sets the speed, the source the frequency.' },
    { code: '2A.3', label: 'Cytoskeleton', why: 'What microscopes made visible.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4D.', 'Written from your physics class slides (chapter 18) and your equation sheet, read in your Google Drive, with a point list from your Kaplan Physics and Math book (chapter 8) and your sound and light question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The covered lens, goggles under water, remedies for lens flaws, the history of glasses and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic lines) and questions are original, written for MCAT OS. The eye drawing is strongly exaggerated, and the passage data are made up for practice.'],
}
