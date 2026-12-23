import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { AfterLab, BarLab, CrossLab, EyeLab, FocusLab, RodSteps, RodTable, SpotLab, StarLab, StreamSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6A.2 Vision: four lessons, in teaching order. */
export const vision: LearnSubtopic = {
  code: '6A.2',
  hook: 'Your eyes have a hole in the picture, darkness switches them on, and the world lands on the wrong side of the brain.',
  passages: [
    {
      id: 'rods',
      title: 'Inside a single rod',
      text: ['Rods from mice are studied one by one. The voltage of the cell and the glutamate it releases are measured, in the dark or after a flash (Table 1).'],
      figure: () => h(RodTable),
    },
  ],
  lessons: [
    {
      id: '6A.2-1',
      title: 'A camera with a hole',
      emoji: '👁️',
      blurb: 'The parts of the eye, focus, and the blind spot.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The disappearing friend', emoji: '🙈', text: ['Right now, a piece of the world is **missing** in each of your eyes. It’s big enough to hide a face across the room.', 'You’ve never noticed. No one tells you. In a moment you’ll **see it yourself**.'] },
        { kind: 'explore', title: 'Through the eye', text: 'Tap each part. Red shows where it is.', visual: () => h(EyeLab) },
        { kind: 'teach', title: 'The way of the light', text: ['**Cornea** (bends most) → **aqueous humor** → **pupil** → **lens** (fine focus) → **vitreous humor** → **retina**.', '**Aqueous humor:** thin fluid, made by the **ciliary body**, drains through the **canal of Schlemm**. If the drain clogs, pressure rises: **glaucoma**.', '**Vitreous humor:** clear gel, keeps the eye round.', 'Light has two features: its **wavelength** is the **color**, its **amplitude** the **brightness**.', 'The picture on the retina is **upside down**. The brain sorts it out.'], remember: 'Cornea, pupil, lens, retina.' },
        { kind: 'explore', title: 'Near, far, bright, dark', text: 'Watch lens and pupil.', visual: () => h(FocusLab) },
        { kind: 'check', question: { id: '6A.2-1a', prompt: 'After hours of reading your eyes are tired. Which muscle was working?', options: ['The ciliary muscle', 'The iris', 'The eyelid', 'None, near is rest'], answer: 0, why: ['It contracts for near things, so the lens becomes round.', 'It sets the pupil.', 'That isn’t the point here.', 'Far is rest.'] } },
        { kind: 'explore', title: 'Find your blind spot', text: 'This really works. Try it!', visual: () => h(SpotLab) },
        { kind: 'mnemonic', title: 'Near and round', phrase: 'Near: tight muscle, loose strings, fat lens', parts: [{ cue: 'tight muscle', means: 'Ciliary muscle contracts' }, { cue: 'loose strings', means: 'Suspensory ligaments go slack' }, { cue: 'fat lens', means: 'It becomes round and bends more' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Parts and jobs', intro: 'Match.', pairs: [['Iris', 'Sets the pupil'], ['Lens', 'Fine focus'], ['Choroid', 'Blood and dark lining'], ['Optic disc', 'No sensors at all']] },
        { kind: 'check', question: { id: '6A.2-1b', prompt: 'Why don’t you notice your blind spot in everyday life?', options: ['The other eye and the brain fill it in', 'It is in the lens', 'It exists only in some people', 'It closes in the light'], answer: 0, why: ['The spots of the two eyes lie in different places.', 'It is in the retina.', 'Everyone has it.', 'It never closes.'] } },
      ],
    },
    {
      id: '6A.2-2',
      title: 'Darkness switches it on',
      emoji: '🌙',
      blurb: 'Rods, cones and phototransduction.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The shy star', emoji: '⭐', text: ['A dark night. At the edge of your sight you see a faint star. You look **right at it**: gone. You look away: **there it is again**.', 'Sailors and stargazers have known this for ages: look **beside** it.'] },
        { kind: 'explore', title: 'Look or look past?', text: 'Try all four.', visual: () => h(StarLab) },
        { kind: 'teach', title: 'Rods and cones', text: ['**Rods:** about **120 million**, at the edges. Very sensitive, **no color**, slow to recover. Pigment: **rhodopsin**.', '**Cones:** about **6 million**, in the **fovea**. **Color and detail**, need much light, quick to recover.', '**Layers:** photoreceptor → **bipolar** cell → **ganglion** cell. The ganglion axons are the **optic nerve**.', '**Horizontal** and **amacrine** cells link sideways and sharpen edges.', 'Strange: the light has to go **through** the other layers first.'], remember: 'Cones: color, center. Rods: at the rim, for the night.' },
        { kind: 'check', question: { id: '6A.2-2a', prompt: 'At dusk a red flower looks gray. Why?', options: ['Only the rods still work well, and they know no color', 'Red light doesn’t exist in the evening', 'The cones have died', 'The lens gets cloudy'], answer: 0, why: ['The cones lack light.', 'It’s just weaker.', 'They are there again tomorrow.', 'It stays clear.'] } },
        { kind: 'animate', title: 'Light turns the rod OFF', visual: RodSteps, steps: ['In the **dark**, **cGMP** holds Na⁺ channels open. The rod is **depolarized** and gives off **glutamate** all the time.', 'Light turns **11-cis retinal** into **all-trans**. Rhodopsin changes its shape.', 'The G protein **transducin** switches on **phosphodiesterase (PDE)**.', 'PDE cuts cGMP. The Na⁺ channels **close**.', 'The rod **hyperpolarizes**, gives off **less glutamate**. For the ON bipolar cell glutamate was a brake. Now it wakes.'] },
        { kind: 'teach', title: 'Why backward?', text: ['Most sensors **depolarize** with their stimulus. Rods and cones do the opposite.', 'Rods and cones make **no action potentials**, only graded changes. The first real action potentials come from the **ganglion cells**.', 'Retinal is made from **vitamin A**. If it’s lacking, night vision goes first.', 'One photon sets off many cGMP cuts: **amplification**, as with other G proteins.'], remember: 'Light on, rod off.' },
        { kind: 'mnemonic', title: 'The chain', phrase: 'Rhoda Trains Penguins to Cut Cookies', parts: [{ cue: 'Rhoda', means: 'Rhodopsin takes in the light' }, { cue: 'Trains', means: 'Transducin' }, { cue: 'Penguins', means: 'PDE' }, { cue: 'Cut Cookies', means: 'cGMP is cut, channels close' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Rod or cone?', rounds: [{ target: 'Tap what belongs to CONES', hits: ['Color', 'Fovea', 'Fine detail', 'Bright light'], misses: ['Dim light', '120 million', 'Edge of the retina', 'Only gray'], lesson: 'Cone and color both start with C.' }] },
        { kind: 'check', question: { id: '6A.2-2b', prompt: 'A drug raises cGMP in rods and doesn’t let it fall. In light the rods', options: ['behave as if it were dark', 'hyperpolarize more', 'give off no glutamate', 'turn into cones'], answer: 0, why: ['The channels stay open.', 'For that cGMP would have to fall.', 'They keep releasing it.', 'No.'] } },
      ],
    },
    {
      id: '6A.2-3',
      title: 'The big crossing',
      emoji: '🔀',
      blurb: 'From retina to cortex, and what a cut does.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Half a plate', emoji: '🍽️', text: ['After a stroke a man eats only the **left** half of his plate. He sees nothing on the right.', 'He covers one eye: the same. The other: the same.', 'So it isn’t **his eyes**. But where is it?'] },
        { kind: 'explore', title: 'Cut and look', text: 'Predict first: what will be missing?', visual: () => h(CrossLab) },
        { kind: 'teach', title: 'The route', text: ['**Optic nerve → optic chiasm → optic tract → LGN** (thalamus) **→ visual cortex (V1)** in the **occipital lobe**.', 'Only fibers from the **nose side** of each retina cross.', 'So the **left field** goes to the **right** brain. The **field** crosses, not the eye!', 'A side path goes to the **superior colliculus** in the midbrain: it turns eyes and head toward something.'], remember: 'Left field, right brain, from both eyes.' },
        { kind: 'match', title: 'Where’s the damage?', intro: 'Match loss and place.', pairs: [['One eye blind', 'Optic nerve'], ['Both outer halves gone', 'Middle of the chiasm'], ['Left half gone in both eyes', 'Right tract or cortex'], ['Right half gone in both eyes', 'Left tract or cortex']] },
        { kind: 'mnemonic', title: 'Two stops in the thalamus', phrase: 'L for Light, M for Music', parts: [{ cue: 'L for Light', means: 'LGN (lateral geniculate nucleus): seeing' }, { cue: 'M for Music', means: 'MGN (medial geniculate nucleus): hearing' }], note: 'A classic memory line.' },
        { kind: 'teach', title: 'Three questions for any case', text: ['**1. One eye or both?** One: before the chiasm.', '**2. Both: the same half?** After the chiasm, on the **opposite** side.', '**3. Both: outer halves?** The chiasm itself.'], remember: 'One eye: before. Same side: after. Both outsides: in the middle.' },
        { kind: 'check', question: { id: '6A.2-3a', prompt: 'You look straight ahead. A bird is on your right. Which statement is right?', options: ['Both eyes see it, the left brain processes it', 'Only the right eye sees it', 'The right brain processes it', 'Both brain halves get it at the same time from the eyes'], answer: 0, why: ['The field crosses.', 'The left one sees it too, unless the nose is in the way.', 'It is the opposite side.', 'First only one.'] } },
      ],
    },
    {
      id: '6A.2-4',
      title: 'Putting the picture together',
      emoji: '🧩',
      blurb: 'Feature detection, parallel processing and color.',
      covers: [1, 3, 4],
      slides: [
        { kind: 'story', title: 'The cat and the glass slide', emoji: '🐈', text: ['Around 1960, David Hubel and Torsten Wiesel show a cat dots of light. The brain cell they’re listening to stays **silent**. For hours.', 'Then they push in a new glass slide, and the cell goes off **like a machine gun**. The dot? No: the thin **shadow of the edge** of the glass!', 'The cell wanted a **line**. At exactly one angle.'] },
        { kind: 'explore', title: 'Please a cell', text: 'Turn the bar until it fires.', visual: () => h(BarLab) },
        { kind: 'teach', title: 'Feature detection', text: ['**Feature detectors:** cells in the cortex, each for **one** feature. An edge at one angle, a direction of movement.', 'From many simple ones the brain builds complex shapes, up to **faces**.'], remember: 'One cell, one favorite feature.' },
        { kind: 'animate', title: 'Two streams', visual: StreamSteps, steps: ['The picture arrives in V1.', '**Ventral stream**, to the **temporal** lobe: shape, fine detail, color, identity. Fed mainly by the **parvo** path.', '**Dorsal stream**, to the **parietal** lobe: movement, depth, place. Fed mainly by the **magno** path.', '**Parallel processing:** all at the same time, not one after another.'] },
        { kind: 'check', question: { id: '6A.2-4a', prompt: 'Someone can grasp a cup skillfully but can’t say what it is. What is damaged?', options: ['The ventral stream', 'The dorsal stream', 'The chiasm', 'The rods'], answer: 0, why: ['“What” is missing, “where” works.', 'Then grasping would fail.', 'Then the edges would be missing.', 'That isn’t about names.'] } },
        { kind: 'explore', title: 'Tire out your color cells', text: 'Look first, then tap.', visual: () => h(AfterLab) },
        { kind: 'teach', title: 'Two color theories, both right', text: ['**Trichromatic theory** (Young, Helmholtz): three types of cones, roughly red, green, blue. All colors are mixtures. Explains **color blindness**: a cone type is missing or changed.', '**Opponent process** (Hering): pairs **red–green, blue–yellow, black–white**. Explains **afterimages** and why there’s no “reddish green”.', '**First** the cones, **then** pairs in ganglion cells and the LGN.'], remember: 'Three in the cones, pairs behind them.' },
        { kind: 'mnemonic', title: 'Streams', phrase: 'Dorsal goes up like a dorsal fin and watches where', parts: [{ cue: 'up like a dorsal fin', means: 'Dorsal: upward to the parietal lobe, where and how it moves' }, { cue: 'the other', means: 'Ventral: down to the temporal lobe, what it is' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6A.2-4b', prompt: 'In a test, people name the color of a moving ball more slowly than that of a resting one. The best explanation is that', options: ['the brain is processing motion at the same time', 'color always takes longer than motion', 'the cones don’t see moving things', 'the ball changes color'], answer: 0, why: ['Two paths work at once and share attention.', 'It is slower only with the motion.', 'They do.', 'It doesn’t.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Seeing', sources: [], note: 'From cornea to cortex.' },
    { id: 1, parent: 0, label: 'The eye', sources: [], note: 'Cornea bends most, lens focuses.' },
    { id: 2, parent: 0, label: 'Rods and cones', sources: [], note: 'Night and color.' },
    { id: 3, parent: 2, label: 'Light: rod off', sources: [], note: 'Less cGMP, Na⁺ channels close.' },
    { id: 4, parent: 0, label: 'Crossing', sources: [], note: 'Left field, right brain.' },
    { id: 5, parent: 0, label: 'Feature detectors', sources: [], note: 'One angle per cell.' },
    { id: 6, parent: 0, label: 'What and where', sources: [], note: 'Ventral and dorsal.' },
    { id: 7, parent: 0, label: 'Color', sources: [], note: 'Three cones, then pairs.' },
  ],
  connections: [
    { code: '3A.4', label: 'Biosignaling', why: 'Rhodopsin and transducin are a G protein pathway.' },
    { code: '4D.2', label: 'Light', why: 'Wavelength is color.' },
    { code: '4D.4', label: 'Geometrical optics', why: 'Lenses, nearsighted and farsighted.' },
    { code: '5D.5', label: 'Lipids', why: 'Vitamin A.' },
    { code: '6A.5', label: 'Perception', why: 'What we make of the picture.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6A.', 'Scope and key rules follow a point list made from UWorld Behavioral Sciences (chapter 10), your Khan Academy notes, your question set on sensation and perception, and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Lens shape for near and far, the glaucoma line, both color theories in sequence, the blind spot test, the story of Hubel and Wiesel and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The cell curve shows the principle with example values, and the passage data are made up for practice.'],
}
