import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AirLab, DecibelLab, DistanceLab, DopplerSteps, EchoLab, EchoTable, MachLab, PassLab, PipeLab, RaceLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 4D.1 Sound: five lessons, in teaching order. */
export const sound: LearnSubtopic = {
  code: '4D.1',
  hook: 'A guitar, an ambulance and a baby’s first picture: all of it is air or tissue being pushed.',
  passages: [
    {
      id: 'echo',
      title: 'A look into the forearm',
      text: ['An ultrasound probe sends short pulses into a forearm and waits for echoes. An echo arises wherever two layers meet (Table 1). For all soft layers the device reckons with 1.54 mm/µs. All times are for the whole way, out and back.'],
      figure: () => h(EchoTable),
    },
  ],
  lessons: [
    {
      id: '4D.1-1',
      title: 'The air that pushes',
      emoji: '🥁',
      blurb: 'How sound is made, and why it hurries through steel.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'Ear on the rail', emoji: '🛤️', text: ['In old westerns someone lays an ear on the track: “Train’s coming!” In the air there’s nothing to hear yet.', 'Sound needs **something to push**. And the stiffer that something is, the faster the push is passed on.'] },
        { kind: 'explore', title: 'Look into the air', text: 'Watch the red column.', visual: () => h(AirLab) },
        { kind: 'teach', title: 'From drum to ear', text: ['Something **vibrates** and pushes the medium: a drum, vocal cords, a string.', '**Compression** (dense) and **rarefaction** (thin) travel on. The particles only swing back and forth **along** the direction of travel: a **longitudinal** wave.', 'No medium, **no sound**. In space, no one hears the bang.'], remember: 'The pattern travels, not the air.' },
        { kind: 'explore', title: 'Air, water, steel', text: 'How long does sound need?', visual: () => h(RaceLab) },
        { kind: 'teach', title: 'Who sets what?', text: ['**v = f λ**', 'The **medium** sets the **speed**. **v = √(stiffness ÷ density)**. Stiffer = faster. At the same stiffness, denser = slower. Warmer air = faster.', 'The **source** sets the **frequency**. It stays when the sound passes into another medium. So the **wavelength** has to adjust.'], remember: 'Solids are denser, but MUCH stiffer. That’s why they win.' },
        { kind: 'mnemonic', title: 'Who is faster?', phrase: 'Stiff is swift', parts: [{ cue: 'Stiff', means: 'Solid > liquid > gas' }, { cue: 'swift', means: 'Greater speed of sound' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.1-1a', prompt: 'A speaker at 1,000 Hz is lowered from air into water. What happens to the wavelength?', options: ['It grows about fourfold', 'It stays the same', 'It shrinks to a quarter', 'It becomes zero'], answer: 0, why: ['v grows from 344 to 1,480 m/s, f stays.', 'f stays, not λ.', 'The other way around.', 'No.'] } },
      ],
    },
    {
      id: '4D.1-2',
      title: 'Loud, louder, decibels',
      emoji: '📢',
      blurb: 'A scale of powers of ten, and where sound goes.',
      covers: [2, 3],
      slides: [
        { kind: 'story', title: 'An ear for everything', emoji: '👂', text: ['Your ear hears a falling pin, and it survives a concert. The concert is a **hundred billion** times as intense.', 'Nobody wants to write that many zeros. So we count the **zeros** instead. That’s the decibel.'] },
        { kind: 'explore', title: 'Climb the stairs', text: 'Each stair is a factor of ten.', visual: () => h(DecibelLab) },
        { kind: 'teach', title: 'Intensity and level', text: ['**Intensity I = power ÷ area**, in W/m². It grows with the **square of the amplitude**.', '**β = 10 log (I ÷ I₀)**, with I₀ = 10⁻¹² W/m²', '**+10 dB** = ×10. **+20 dB** = ×100. **+3 dB** ≈ ×2.', '**Example:** I = 10⁻³ W/m². I / I₀ = 10⁹. So 90 dB.'], remember: 'Add decibels, multiply intensity.' },
        { kind: 'check', question: { id: '4D.1-2a', prompt: 'One violin plays at 60 dB. Ten equal violins play at about', options: ['70 dB', '600 dB', '61 dB', '80 dB'], answer: 0, why: ['×10 = +10 dB.', 'Levels aren’t added.', '×10 isn’t +1.', 'That’s 100 violins.'] } },
        { kind: 'explore', title: 'Step back', text: 'How fast does it get quieter?', visual: () => h(DistanceLab) },
        { kind: 'teach', title: 'Two ways to get quieter', text: ['**Spreading:** the same power over ever more area. **I ~ 1/r²**.', '**Attenuation (damping):** energy leaves the sound. **Absorbed** (becomes heat), **scattered**, or **reflected** at boundaries.', '**High frequencies** are absorbed more. That’s why only the bass comes through the wall. But no tone changes its **frequency** on the way: pitch stays.'], remember: 'Spreading thins it out. Damping takes it away.' },
        { kind: 'match', title: 'What’s behind it?', intro: 'Match.', pairs: [['Curtains make the room quieter', 'Absorption'], ['The canyon answers', 'Reflection'], ['Quieter in an open field', 'Spreading over more area'], ['Swinging dies away by itself', 'Damping']] },
        { kind: 'check', question: { id: '4D.1-2b', prompt: 'Sound goes from air into the skull bone. What happens to intensity and speed?', options: ['Intensity falls, speed rises', 'Both rise', 'Both fall', 'Intensity rises, speed falls'], answer: 0, why: ['Much is reflected. The part that gets in travels faster.', 'No energy is added.', 'A solid is faster.', 'Backwards.'] } },
      ],
    },
    {
      id: '4D.1-3',
      title: 'The ambulance passes by',
      emoji: '🚑',
      blurb: 'Pitch and the Doppler effect.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'Neee-yowww', emoji: '🚑', text: ['Every child can imitate a race car: high, then low. “Neeee-yowww.”', 'The driver hears **no** drop. For them the engine sounds the same all the time. The drop exists only for **you**.'] },
        { kind: 'animate', title: 'Crowded and stretched', visual: DopplerSteps, steps: ['Every circle is a crest. A source at rest sends evenly.', 'Now it moves. Every new crest starts a little further to the right.', '**In front:** the crests come close together. Short λ, **higher** f.', '**Behind:** they lie far apart. Long λ, **lower** f.'] },
        { kind: 'explore', title: 'Let it drive by', text: 'Watch both bars. Do they do the same?', visual: () => h(PassLab) },
        { kind: 'teach', title: 'The formula', text: ['**f′ = f × (v ± v observer) ÷ (v ∓ v source)**', 'Choose each sign **on its own**. Observer moves toward the source: **+** on top. Source moves toward the observer: **−** below. Away: the other sign.', '**Example:** 1,200 Hz siren, car at 30 m/s, sound 344 m/s. Coming: 1200 × 344 / 314 = **1,315 Hz**. Leaving: 1200 × 344 / 374 = **1,104 Hz**.'], remember: 'Toward: high. Away: low. Test your sign with that.' },
        { kind: 'teach', title: 'Echo from something moving', text: ['A radar gun or a blood flow probe hears an **echo**. The shift happens **twice**: when hitting and when coming back.', '**Δf ≈ 2 f v ÷ (wave speed)**, if v is small.', '**Pitch** = what we make of frequency. We hear about 20 Hz to 20,000 Hz. Below is infrasound, above ultrasound. Tighter vocal cords, higher voice.'], remember: 'Echo from a moving thing: times two.' },
        { kind: 'mnemonic', title: 'Direction', phrase: 'Coming? Climbing. Leaving? Lower.', parts: [{ cue: 'Coming, climbing', means: 'Approaching: f higher, λ shorter' }, { cue: 'Leaving, lower', means: 'Going away: f lower, λ longer' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.1-3a', prompt: 'You and an ambulance drive at the same speed in the same direction, you ahead. What do you hear?', options: ['The true pitch', 'Higher', 'Lower', 'Nothing'], answer: 0, why: ['No relative motion: the distance stays the same. The two effects cancel.', 'Only if it caught up.', 'Only if it fell back.', 'You do hear it.'] } },
        { kind: 'check', question: { id: '4D.1-3b', prompt: 'You ride around a loudspeaker in a circle. The pitch you hear', options: ['stays the true pitch', 'keeps rising', 'keeps falling', 'swings up and down'], answer: 0, why: ['You never get closer nor farther.', 'You don’t approach.', 'You don’t recede.', 'The distance doesn’t change.'] } },
      ],
    },
    {
      id: '4D.1-4',
      title: 'Why a flute sings',
      emoji: '🎸',
      blurb: 'Resonance in strings and pipes.',
      covers: [6],
      slides: [
        { kind: 'story', title: 'The swing and the glass', emoji: '🎠', text: ['Push a swing at just the **right beat**, and small pushes become a big flight. At the wrong beat, nothing comes of it.', 'A string and a pipe also have such beats. All others die away at once. What’s left is a **note**.'] },
        { kind: 'explore', title: 'What fits in?', text: 'Try all three, each with several patterns.', visual: () => h(PipeLab) },
        { kind: 'teach', title: 'Three rules', text: ['**String, both ends fixed:** still at both ends (**nodes**). λ = 2L/n', '**Open pipe:** widest at both ends (**antinodes**). λ = 2L/n', '**Pipe closed at one end:** node at the closed end, antinode at the open one. **λ = 4L/n, only n = 1, 3, 5...**', 'Then always: **f = v ÷ λ**.', '**Counting trick:** the harmonic’s number = antinodes on a string, nodes in an open pipe, **quarter waves** in a closed pipe.'], remember: 'Closed at one end: 4L, and only odd ones.' },
        { kind: 'teach', title: 'Tuning', text: ['**String:** more **tension** or a **lighter** string → faster wave → higher note. Shorter → higher.', 'All harmonics on one string have the **same speed**. Only λ and f differ.', '**Resonance:** driven at its own frequency, the swing grows. Damping limits it.', '**Beats:** two nearly equal tones swell and fade. Beat frequency = **|f₁ − f₂|**.'], remember: 'Shorter, tighter, lighter: higher.' },
        { kind: 'bubbles', title: 'Closed pipe', rounds: [{ target: 'A pipe closed at one end has a fundamental of 100 Hz. Which tones can also sound?', hits: ['300 Hz', '500 Hz', '700 Hz'], misses: ['200 Hz', '400 Hz', '600 Hz'], lesson: 'Only odd multiples.' }] },
        { kind: 'mnemonic', title: 'Closed pipe', phrase: 'One door shut: four walls, odd guests', parts: [{ cue: 'four walls', means: 'λ = 4L/n' }, { cue: 'odd guests', means: 'n = 1, 3, 5' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.1-4a', prompt: 'You put your hand over one end of an open pipe. The fundamental becomes', options: ['half as high', 'twice as high', 'the same', 'four times as high'], answer: 0, why: ['λ goes from 2L to 4L.', 'The other way around.', 'The boundary changed.', 'No.'] } },
        { kind: 'check', question: { id: '4D.1-4b', prompt: 'A string of 0.60 m carries its 3rd harmonic. The wavelength?', options: ['0.40 m', '1.20 m', '0.20 m', '1.80 m'], answer: 0, why: ['2 × 0.60 / 3.', 'That’s the fundamental.', 'That’s half a wave.', 'No.'] } },
      ],
    },
    {
      id: '4D.1-5',
      title: 'Too high to hear, too fast to hear coming',
      emoji: '🦇',
      blurb: 'Ultrasound and shock waves.',
      covers: [7, 8],
      slides: [
        { kind: 'story', title: 'The bat and the baby', emoji: '🦇', text: ['A bat calls, waits for the echo, and knows: moth, 2 meters, coming closer.', 'At the doctor’s office, a probe on the belly does the same. It asks the body: **how long until you answer?**'] },
        { kind: 'explore', title: 'Measure with echoes', text: 'Later echo, deeper boundary.', visual: () => h(EchoLab) },
        { kind: 'teach', title: 'Ultrasound', text: ['Above **20 kHz**. **Depth = speed × time ÷ 2.**', 'An **echo** arises where two layers differ. Strongly different (tissue/bone, tissue/air) = strong echo.', '**High frequency:** short waves, fine detail, but absorbed sooner. **Low:** deeper, but blurrier.', 'No ionizing radiation. That’s why it’s used for babies.'], remember: 'Don’t forget the way back: ÷ 2.' },
        { kind: 'check', question: { id: '4D.1-5a', prompt: 'The front wall of an organ answers after 20 µs, the back wall after 60 µs. v = 1.5 mm/µs. How thick is it?', options: ['30 mm', '60 mm', '45 mm', '15 mm'], answer: 0, why: ['40 × 1.5 / 2.', 'Forgot ÷ 2.', 'That’s the depth of the back wall.', 'That’s the depth of the front wall.'] } },
        { kind: 'explore', title: 'Faster than your own sound', text: 'Push the speed past 1.', visual: () => h(MachLab) },
        { kind: 'teach', title: 'Shock waves', text: ['If the source is **faster than sound**, the crests pile up into a **cone**: a jump in pressure, the **sonic boom**.', 'The cone travels along the whole time. You hear the bang when it reaches **you**, not when the plane “breaks through”.', 'In medicine, focused shock waves shatter **kidney stones** from outside.'], remember: 'v source > v sound: a cone.' },
        { kind: 'mnemonic', title: 'Echo', phrase: 'There and back again: half of it', parts: [{ cue: 'There and back', means: 'The time covers both ways' }, { cue: 'half of it', means: 'Depth = v × t ÷ 2' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '4D.1-5b', prompt: 'A jet flies at twice the speed of sound directly over you. When do you hear the bang?', options: ['After it has already flown past overhead', 'Before you see it', 'Exactly when it’s above you', 'Only when it breaks through the sound barrier'], answer: 0, why: ['The cone trails behind it.', 'It outruns its sound.', 'The cone reaches the ground later.', 'It drags the cone along the whole time.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Sound', sources: [], note: 'Longitudinal, needs a medium.' },
    { id: 1, parent: 0, label: 'Speed', sources: [], note: 'Medium sets it: solid > liquid > gas.' },
    { id: 2, parent: 0, label: 'Loudness', sources: [], note: 'Intensity, decibels.' },
    { id: 3, parent: 2, label: 'Quieter', sources: [], note: '1/r² and damping.' },
    { id: 4, parent: 0, label: 'Pitch', sources: [], note: 'Frequency.' },
    { id: 5, parent: 4, label: 'Doppler', sources: [], note: 'Toward: higher.' },
    { id: 6, parent: 4, label: 'Resonance', sources: [], note: '2L/n or 4L/n (odd).' },
    { id: 7, parent: 0, label: 'Ultrasound', sources: [], note: 'Depth = vt/2.' },
    { id: 8, parent: 0, label: 'Shock wave', sources: [], note: 'Faster than sound.' },
  ],
  connections: [
    { code: '4A.6', label: 'Periodic motion', why: 'Amplitude, frequency and beats.' },
    { code: '6A.3', label: 'Hearing', why: 'How the ear turns pressure into signals.' },
    { code: '4B.2', label: 'Circulation', why: 'Doppler ultrasound measures blood flow.' },
    { code: '4D.2', label: 'Light', why: 'Also a wave, but transverse and without a medium.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 4D.', 'Written from your physics class slides (chapters 15 and 16), read in your Google Drive, with a point list from your Kaplan Physics and Math book (chapter 7), your Chem/Phys Foundations book and your sound and light question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The square of the amplitude, +3 dB for double, the speed in steel, the everyday decibel examples, the shock cone and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
