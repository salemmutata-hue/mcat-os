import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { FieldSteps, FilmLab, FilterLab, PolSteps, ScreenLab, SlitSteps, SpectrumLab, WingTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4D.2 Light, electromagnetic radiation: five lessons, in teaching order. */
export const light: LearnSubtopic = {
  code: '4D.2',
  hook: 'Soap bubbles have no paint. Sunglasses know directions. Light plus light can make dark.',
  passages: [
    {
      id: 'wing',
      title: 'A blue that isn’t in there',
      text: ['The wing of a tropical butterfly shines a bright blue. Under the electron microscope its scales show thin, regular layers with air between them. A team measures which wavelength the wing reflects most strongly, under four conditions (Table 1), always with the light coming from straight above.'],
      figure: () => h(WingTable),
    },
  ],
  lessons: [
    {
      id: '4D.2-1',
      title: 'The wave that needs nothing',
      emoji: '🌈',
      blurb: 'Fields, speed, the spectrum, photon energy.',
      covers: [4, 5, 6, 7, 8],
      slides: [
        { kind: 'story', title: 'Eight minutes old', emoji: '☀️', text: ['The sunlight on your hand is about eight minutes old. On its way here there was **nothing**: no air, no water.', 'Sound would never have made it. Light needs **no medium** at all: it’s two **fields** that keep creating each other.'] },
        { kind: 'animate', title: 'Two fields, one direction', visual: FieldSteps, steps: ['The **electric field E** swings. Nothing material moves, only a field.', 'At right angles to it swings the **magnetic field B**, in step.', 'And at right angles to **both** the wave travels: it’s **transverse**.', 'In a vacuum always at **c = 3 × 10⁸ m/s**, whatever the color.'] },
        { kind: 'explore', title: 'The whole family', text: 'Slide from gamma rays to radio. Visible light is a thin slice.', visual: () => h(SpectrumLab) },
        { kind: 'teach', title: 'Three formulas, one idea', text: ['**c = λ f** and **E = h f = h c ÷ λ**', '**Short wave = high frequency = much energy per photon.**', '**Brighter** light = **more** photons, not stronger ones.', 'Handy: E (in eV) = 1240 ÷ λ (in nm). At 620 nm: 2 eV.'], remember: 'λ up, f down, E down.' },
        { kind: 'teach', title: 'What color is', text: ['**Visible:** about 400 nm (violet) to 700 nm (red). White = all together.', 'A red apple swallows the rest and sends back red. In pure **green** light it looks **black**: there’s nothing to send back.', 'The sky is blue because air **scatters** short waves more strongly.'], remember: 'You see what comes back.' },
        { kind: 'mnemonic', title: 'Long to short', phrase: 'Red Mice In Velvet Use Xylophones, Giggling', parts: [{ cue: 'Red Mice In', means: 'Radio, Microwave, Infrared' }, { cue: 'Velvet Use', means: 'Visible, Ultraviolet' }, { cue: 'Xylophones, Giggling', means: 'X-rays, Gamma' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.2-1a', prompt: 'You turn a red laser up to twice the power. What doubles?', options: ['The number of photons per second', 'The energy of each photon', 'The frequency', 'The speed'], answer: 0, why: ['Same photons, more of them.', 'It depends only on f.', 'It’s still red.', 'Always c.'] } },
      ],
    },
    {
      id: '4D.2-2',
      title: 'Light plus light makes dark',
      emoji: '🦓',
      blurb: 'Interference and Young’s two slits.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The argument of 1801', emoji: '🕯️', text: ['For a hundred years many believed: light is made of tiny balls. Then Thomas Young sent light through **two** narrow openings.', 'Balls would make two stripes. On the wall stood **many**. And in between it was dark, although both openings were letting light through.'] },
        { kind: 'animate', title: 'Why stripes?', visual: SlitSteps, steps: ['Both slits get the **same** wave. That’s why they stay in step (**coherent**).', 'Behind every slit the wave spreads: **diffraction**.', 'Both ways equally long, or different by **whole wavelengths**: crest on crest, **bright**.', 'Different by **half a wavelength**: crest on trough, **dark**.'] },
        { kind: 'explore', title: 'Change everything', text: 'Which slider pulls the bands apart? Which pushes them together?', visual: () => h(ScreenLab, { only: 'double' }) },
        { kind: 'teach', title: 'The formulas', text: ['**Bright: d sin θ = m λ**, m = 0, 1, 2...', '**Dark: d sin θ = (m + ½) λ**', '**Spacing on the screen: Δy = λ L ÷ d**', '**Example:** 550 nm, d = 0.14 mm, L = 0.70 m: 550 × 10⁻⁹ × 0.70 ÷ 1.4 × 10⁻⁴ = **2.75 mm**.'], remember: 'Red spreads wider than blue. Slits closer together, bands farther apart.' },
        { kind: 'mnemonic', title: 'Bright or dark', phrase: 'Whole is bright, half is night', parts: [{ cue: 'Whole', means: 'Path difference mλ: bright' }, { cue: 'half', means: 'Path difference (m + ½)λ: dark' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.2-2a', prompt: 'You swap a red laser for a green one. The bands', options: ['move closer together', 'move apart', 'stay the same', 'disappear'], answer: 0, why: ['Shorter λ, smaller spacing.', 'The other way around.', 'λ is in the formula.', 'No.'] } },
        { kind: 'check', question: { id: '4D.2-2b', prompt: 'Two speakers send the same 340 Hz tone (v = 340 m/s). You stand 3.0 m from one and 4.5 m from the other. What do you hear?', options: ['Almost nothing', 'Especially loud', '680 Hz', 'A tone swelling and fading'], answer: 0, why: ['λ = 1 m, difference 1.5 m = 1½ λ: cancels.', 'Only at a whole number.', 'The frequency stays.', 'For that, two frequencies are needed.'] } },
      ],
    },
    {
      id: '4D.2-3',
      title: 'Many slits, one slit, no slit',
      emoji: '💿',
      blurb: 'Gratings, single slits and X-rays in crystals.',
      covers: [1, 2],
      slides: [
        { kind: 'story', title: 'The rainbow on the disc', emoji: '💿', text: ['Tilt an old CD in the light: rainbows. There’s no color in it, only grooves, very close together and very regular.', 'With the same trick Rosalind Franklin photographed **DNA** in 1952. Her grooves were atoms.'] },
        { kind: 'explore', title: 'Three patterns', text: 'Keep the sliders still and switch between the three.', visual: () => h(ScreenLab) },
        { kind: 'teach', title: 'Don’t mix them up', text: ['**Grating:** bright at **d sin θ = mλ**, like two slits, but **sharp**. Ideal for splitting light into its colors.', '**Single slit:** same-looking formula, but it gives **dark**: **a sin θ = pλ**, p = 1, 2, 3...', 'The middle band is **2λL ÷ a** wide: twice as wide as the side ones.', 'Diffraction shows clearly when the opening is **about as big as λ**.'], remember: 'One slit: the formula finds the DARK.' },
        { kind: 'check', question: { id: '4D.2-3a', prompt: 'You hold a hair in a green laser beam (530 nm). On a screen 1.2 m away the middle band is 14 mm wide. A hair acts like a slit. How thick is it?', options: ['About 90 µm', 'About 45 µm', 'About 9 µm', 'About 900 µm'], answer: 0, why: ['a = 2λL/w = 2 × 530 × 10⁻⁹ × 1.2 / 0.014.', 'Forgot the 2.', 'A power of ten off.', 'A power of ten off.'] } },
        { kind: 'teach', title: 'X-rays and crystals', text: ['Atoms in a crystal stand about 0.1 to 0.3 nm apart. **X-rays** are just as short.', '**Bragg: 2d sin θ = nλ** gives bright spots. Here θ is measured from the **plane of atoms**, not from the normal.', 'From thousands of spots the structure of a **protein** can be calculated.'], remember: 'Atoms are a grating for X-rays.' },
        { kind: 'match', title: 'Which one?', intro: 'Match the pattern.', pairs: [['Even bands, soft', 'Two slits'], ['Narrow, bright lines', 'Grating'], ['One broad middle band', 'Single slit'], ['Spots from a crystal', 'X-rays']] },
        { kind: 'mnemonic', title: 'Narrow and wide', phrase: 'Squeeze the slit, spread the light', parts: [{ cue: 'Squeeze the slit', means: 'a or d smaller' }, { cue: 'spread the light', means: 'Pattern wider' }], note: HOOK_NOTE },
      ],
    },
    {
      id: '4D.2-4',
      title: 'Colors without paint',
      emoji: '🫧',
      blurb: 'Thin films: soap bubbles, oil, glasses.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The puddle at the gas station', emoji: '🛢️', text: ['Oil is almost colorless. Water too. And yet on the puddle floats a rainbow.', 'The oil film is only a few hundred **nanometers** thick. Light bounces off its **top** and off its **bottom**. The two then meet, and quarrel or get along.'] },
        { kind: 'explore', title: 'Blow a bubble', text: 'Change the thickness. Which color wins? Then try the coating at about 100 nm.', visual: () => h(FilmLab) },
        { kind: 'teach', title: 'The rule in two steps', text: ['**1. Extra path: 2t.** In the film the wavelength is **λ ÷ n**. So compare **2nt** with λ.', '**2. Count flips.** Reflection off something with a **higher n** turns crest to trough: half a wavelength. Off a lower n: nothing.', '**0 or 2 flips:** bright at 2nt = **mλ**. **1 flip:** bright at 2nt = **(m + ½)λ**.'], remember: 'One flip turns the rule over.' },
        { kind: 'teach', title: 'Two examples', text: ['**Soap film, 470 nm, n = 1.33:** 1 flip. 2nt = 1,250 nm. Bright at 1250 ÷ 2.5 = **500 nm**: green.', '**Coating, n = 1.38 on plastic 1.6:** 2 flips. Dark at 2nt = λ/2. For 550 nm: **t = 100 nm**. No glare on your glasses.', 'The bands in the puddle: every color shows where the film has its **thickness**.'], remember: 'Anti-glare: a quarter wavelength thick (in the film).' },
        { kind: 'mnemonic', title: 'Flip', phrase: 'Low to high: flip and cry', parts: [{ cue: 'Low to high', means: 'Reflection off the higher n' }, { cue: 'flip', means: 'Half a wavelength is added' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.2-4a', prompt: 'Oil (n = 1.46) floats on water (n = 1.33). How many flips?', options: ['One, at the top', 'Two', 'None', 'One, at the bottom'], answer: 0, why: ['Air to oil: up. Oil to water: down.', 'Water has a lower n than oil.', 'At the top there is one.', 'There n falls.'] } },
        { kind: 'bubbles', title: 'Structure or pigment?', rounds: [{ target: 'Tap the colors that come from structure, not from pigment', hits: ['Soap bubble', 'Peacock feather', 'Oil on a puddle', 'CD'], misses: ['Carrot', 'Leaf', 'Blood'], lesson: 'Structural colors shimmer: they change with the angle.' }] },
      ],
    },
    {
      id: '4D.2-5',
      title: 'Light with a direction',
      emoji: '🕶️',
      blurb: 'Polarization, linear and circular.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'The rope through the fence', emoji: '🪢', text: ['Shake a rope that runs through a picket fence. Up and down: the wave gets through. Sideways: it’s stuck.', 'A polarizing filter is a **fence for light**. Sunglasses use it against glare from the road, which mostly swings horizontally.'] },
        { kind: 'animate', title: 'Sort the swinging', visual: PolSteps, steps: ['**Unpolarized:** a lamp sends every crosswise direction.', '**Linear:** after the filter only one is left. Half of the light is gone.', '**Crossed:** a second filter at 90° stops the rest.', '**Circular:** two equal waves at right angles, a **quarter wave** apart. The field turns like a clock hand.'] },
        { kind: 'explore', title: 'Turn the filter', text: 'From open to dark.', visual: () => h(FilterLab) },
        { kind: 'teach', title: 'Keep in mind', text: ['Only **transverse** waves can be polarized. Light yes, sound in air no. So polarization **proves** that light is transverse.', '**First filter:** half of unpolarized light. **Each further one:** I = I₀ cos²θ.', '**Chiral** molecules turn the direction of linear light: **optical activity**, measured in a polarimeter.'], remember: 'Aligned: through. Crossed: black.' },
        { kind: 'mnemonic', title: 'Circular', phrase: 'Two at right angles, a quarter late, go round', parts: [{ cue: 'right angles', means: 'Two crosswise waves of equal size' }, { cue: 'a quarter late', means: 'Shifted by 90°' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.2-5a', prompt: 'Light from a lamp passes two filters whose axes differ by 60°. What part gets through?', options: ['12.5%', '25%', '50%', '0%'], answer: 0, why: ['50% × cos² 60° = 50% × 0.25.', 'Forgot the first filter.', 'That’s after the first.', 'Only at 90°.'] } },
        { kind: 'check', question: { id: '4D.2-5b', prompt: 'Through upright sunglasses the glare on a lake is weak. Turned by 90° it’s bright, at 180° weak again. What does it show?', options: ['The reflected light is (mostly) linearly polarized', 'The reflected light is unpolarized', 'The lake sends its own light', 'The glasses are broken'], answer: 0, why: ['Only then does brightness depend on the angle.', 'Then turning would change nothing.', 'No.', 'They do just what they should.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Light as a wave', sources: [], note: 'E, B and direction: all at right angles.' },
    { id: 1, parent: 0, label: 'Spectrum', sources: [], note: 'Short = energetic. E = hc/λ.' },
    { id: 2, parent: 0, label: 'Interference', sources: [], note: 'Whole: bright. Half: dark.' },
    { id: 3, parent: 2, label: 'Two slits, grating', sources: [], note: 'd sin θ = mλ: bright.' },
    { id: 4, parent: 2, label: 'Single slit', sources: [], note: 'a sin θ = pλ: dark.' },
    { id: 5, parent: 2, label: 'Thin film', sources: [], note: '2nt, and count flips.' },
    { id: 6, parent: 2, label: 'X-rays', sources: [], note: '2d sin θ = nλ, crystals.' },
    { id: 7, parent: 0, label: 'Polarization', sources: [], note: 'Linear, circular. Only transverse.' },
  ],
  connections: [
    { code: '4E.2', label: 'Electronic structure', why: 'Photons lift electrons.' },
    { code: '6A.2', label: 'Vision', why: 'Which wavelengths the eye catches.' },
    { code: '1B.1', label: 'Nucleic acids', why: 'The X-ray picture of the double helix.' },
    { code: '4D.3', label: 'Absorption spectra', why: 'What molecules do with each kind of light.' },
    { code: '4D.1', label: 'Sound', why: 'The same interference, but longitudinal.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4D.', 'Written from your physics class slides (chapters 15 and 17) and your equation sheet, read in your Google Drive, with a point list from your Kaplan Physics and Math book (chapter 8), your Chem/Phys Foundations book and your sound and light question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The cos² rule, the third filter, optical activity, the history and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
