import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { FiberNote, GateLab, MiceTable, NoseSteps, OuchSteps, SpinLab, StandLab, TwoPointLab, WireLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 6A.4 Other senses: four lessons, in teaching order. */
export const othersenses: LearnSubtopic = {
  code: '6A.4',
  hook: 'Five senses? Count again. You’d fall over without the ones nobody names.',
  passages: [
    {
      id: 'mice',
      title: 'Sweet lines and bitter lines',
      text: ['Thirsty mice may lick at a bottle for 5 seconds. One group is normal. One lacks the receptor for sweet. In the third, the cells that normally sense sweet ALSO carry a receptor for a bitter substance (Table 1).'],
      figure: () => h(MiceTable),
    },
  ],
  lessons: [
    {
      id: '6A.4-1',
      title: 'Skin, stab and burn',
      emoji: '✋',
      blurb: 'Touch, temperature, pain, and the gate.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The Lego brick', emoji: '🧱', text: ['Night. Barefoot. **Lego.**', 'Your foot is already in the air before you know what happened. **Then** a sharp stab. And a second later the dull **burn** that stays.', 'Three things in a row. Why not all at once?'] },
        { kind: 'explore', title: 'One tip or two?', text: 'Change the gap, then the place.', visual: () => h(TwoPointLab) },
        { kind: 'teach', title: 'Touch', text: ['Sensors: **mechanoreceptors** (pressure, vibration), **thermoreceptors** (warm, cold), **nociceptors** (pain).', '**Two-point threshold:** the smallest gap felt as two.', '**Way:** skin → spinal cord → **thalamus** → **somatosensory cortex** in the **parietal lobe**, on the **opposite** side.', '**Homunculus:** the map of the body there. Lips and fingers are huge, the back is tiny.'], remember: 'Space in the brain follows sensitivity, not size.' },
        { kind: 'animate', title: 'Three answers to the Lego', visual: OuchSteps, steps: ['Nociceptors are mostly **free nerve endings**.', '**Reflex:** the spinal cord answers before the brain knows.', '**A-delta fibers** (thin, a little myelin): first pain.', '**C fibers** (no myelin): second pain, slow and long.'] },
        { kind: 'explore', title: 'The race over one meter', text: 'Shorter bar: sooner there.', visual: () => h(FiberNote) },
        { kind: 'teach', title: 'Hot without heat', text: ['**TRPV1** is a channel that opens with **heat**, from about 43 °C (109 °F).', '**Capsaicin** from chili opens it as well. The nerve reports “hot”, and you sweat.', 'Mint does the same with a sensor for **cold**.'], remember: 'The brain believes the line, not the cause.' },
        { kind: 'explore', title: 'Close the gate', text: 'What does rubbing do?', visual: () => h(GateLab) },
        { kind: 'mnemonic', title: 'Pain fibers', phrase: 'D for Dart, C for Crawl', parts: [{ cue: 'D for Dart', means: 'A-delta: fast, sharp' }, { cue: 'C for Crawl', means: 'C fibers: slow, dull, no myelin' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '6A.4-1a', prompt: 'A stroke damages the right somatosensory cortex. What does the person feel poorly?', options: ['Touch on the left side of the body', 'Touch on the right side', 'Smells', 'Sounds on the right'], answer: 0, why: ['The pathway crosses.', 'It goes to the left half.', 'They go elsewhere.', 'That is the temporal lobe.'] } },
      ],
    },
    {
      id: '6A.4-2',
      title: 'The tongue’s five words',
      emoji: '👅',
      blurb: 'Taste cells and their private lines.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The map that was wrong', emoji: '🗺️', text: ['Perhaps you learned it: sweet at the **tip**, bitter at the **back**.', 'Put a grain of salt on the tip. Then on the side. **Both** taste salty.', 'The map was a misunderstanding of old measurements, and it was copied for decades. **Every** part can taste all five.'] },
        { kind: 'teach', title: 'Five tastes', text: ['**Sweet, umami, bitter:** through **GPCRs**.', '**Salty, sour:** through **ion channels**.', '**Taste buds** sit on **papillae**. The many small rough ones (**filiform**) have **none**: they only grip.', 'Taste cells are **chemoreceptors** and are renewed about every two weeks. So a burned tongue recovers.'], remember: 'Ions go through channels. The others need a G protein.' },
        { kind: 'explore', title: 'Swap the receptor', text: 'The line stays. What does the brain taste?', visual: () => h(WireLab) },
        { kind: 'teach', title: 'Private lines', text: ['Each taste cell has **one** kind of receptor and **its own** line: **labeled lines**.', '**Way:** cranial nerves **VII, IX, X** → brainstem → **thalamus** → **gustatory cortex** (in the insula).'], remember: 'Taste goes through the thalamus. Smell doesn’t.' },
        { kind: 'check', question: { id: '6A.4-2a', prompt: 'A drug blocks the G proteins in taste cells. What can you still taste?', options: ['Salty and sour', 'Sweet and bitter', 'Umami only', 'Nothing'], answer: 0, why: ['They need only ion channels.', 'Both need them.', 'It needs them.', 'Two are left.'] } },
        { kind: 'mnemonic', title: 'Channel or GPCR', phrase: 'S-U-B rides a G train. Salt and sour swim', parts: [{ cue: 'S-U-B', means: 'Sweet, umami, bitter: G protein' }, { cue: 'swim', means: 'Salty and sour: ions through channels' }], note: HOOK_NOTE },
        { kind: 'match', title: 'What does it report?', intro: 'Match taste and message.', pairs: [['Sweet', 'Energy'], ['Umami', 'Protein'], ['Bitter', 'Maybe poison'], ['Sour', 'Acid'], ['Salty', 'Minerals']] },
        { kind: 'check', question: { id: '6A.4-2b', prompt: 'A bitter cell is given a sweet receptor. The mouse licks sugar. What does THIS cell report?', options: ['bitter', 'sweet', 'nothing', 'salty'], answer: 0, why: ['The line of this cell says “bitter”.', 'The receptor doesn’t decide.', 'The cell does fire.', 'That line isn’t involved.'] } },
      ],
    },
    {
      id: '6A.4-3',
      title: 'The nose remembers',
      emoji: '👃',
      blurb: 'Olfactory cells, the bulb, and pheromones.',
      covers: [2, 3, 4, 5],
      slides: [
        { kind: 'story', title: 'Grandma’s hallway', emoji: '🚪', text: ['A strange stairwell. A whiff of floor wax and apple cake. And you’re **six years old** again, at Grandma’s door.', 'No photo does this so suddenly. What does the nose have that the eyes don’t?'] },
        { kind: 'animate', title: 'From scent to memory', visual: NoseSteps, steps: ['High in the nose lies the **olfactory epithelium**. Odor molecules must **dissolve** first.', 'Each cell has **one** type of receptor, a **GPCR**. Humans have about 400 types.', 'Axons pass through the **cribriform plate** to the **olfactory bulb**. All cells of one type meet in the same **glomerulus**.', '**Mitral and tufted cells** carry on to the olfactory cortex, **amygdala** (feeling) and **hippocampus** (memory). **Without the thalamus.**'] },
        { kind: 'teach', title: 'Thousands of scents, 400 receptors', text: ['One scent fits **several** receptors, more or less well. The **pattern** makes the scent, like a chord on a piano.', '**Flavor = taste + smell** (and texture). With a cold, much is missing.', 'A blow to the head can tear the fine axons at the cribriform plate: smell gone.'], remember: 'One cell, one receptor. One scent, one chord.' },
        { kind: 'check', question: { id: '6A.4-3a', prompt: 'Two olfactory cells far apart carry the same receptor type. Their axons', options: ['end in the same glomerulus', 'end in two different ones', 'go to the thalamus', 'join the optic nerve'], answer: 0, why: ['So the bulb sorts by receptor type.', 'Sorted, not scattered.', 'Smell skips it.', 'No.'] } },
        { kind: 'story', title: 'The moth in the moonlight', emoji: '🦋', text: ['A female silk moth sits still and gives off a trace of a substance. A male, **far away**, turns and flies to her.', 'No call, no light. Only **a few molecules**.'] },
        { kind: 'teach', title: 'Pheromones', text: ['Chemicals that an animal gives off and that change the behavior of **others of the same species**.', 'Alarm in ants, trails, mating, marking territory.', 'Many animals have an extra organ for it: the **vomeronasal organ**. Its signal goes to the **amygdala**.', 'In **humans** little of it is left, and an effect is disputed.'], remember: 'Hormone: inside one body. Pheromone: to another of its kind.' },
        { kind: 'mnemonic', title: 'The smell pathway', phrase: 'Every Curious Bloodhound Remembers', parts: [{ cue: 'Every', means: 'Epithelium in the nose' }, { cue: 'Curious', means: 'Cribriform plate' }, { cue: 'Bloodhound', means: 'Bulb with its glomeruli' }, { cue: 'Remembers', means: 'Amygdala and hippocampus' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'Smell or taste?', rounds: [{ target: 'Tap what belongs to SMELL', hits: ['Glomerulus', 'Cribriform plate', 'Mitral cell', 'No thalamus'], misses: ['Papilla', 'Cranial nerve VII', 'Umami', 'Insula'], lesson: 'Both use chemoreceptors, but quite different routes.' }] },
        { kind: 'check', question: { id: '6A.4-3b', prompt: 'A lesion destroys the sensory parts of the thalamus. Which sense suffers least?', options: ['Smell', 'Sight', 'Touch', 'Hearing'], answer: 0, why: ['It doesn’t need it to reach the cortex.', 'Through the LGN.', 'Through the thalamus.', 'Through the MGN.'] } },
      ],
    },
    {
      id: '6A.4-4',
      title: 'Where am I?',
      emoji: '🤸',
      blurb: 'Kinesthetic and vestibular sense.',
      covers: [6, 7],
      slides: [
        { kind: 'story', title: 'In the dark kitchen', emoji: '🌃', text: ['You reach for the glass in the dark and bring it to your mouth. **No** drop is spilled.', 'You didn’t see your arm, didn’t feel it touch anything. Yet you **knew** where it was.'] },
        { kind: 'teach', title: 'Kinesthetic sense', text: ['Sensors in **muscles** (spindles), **tendons** and **joints** report where your limbs are and how they move.', 'Some books separate **proprioception** (position) and **kinesthesia** (movement). Many use them as one.', 'Without it you’d have to **watch** your feet at each step.'], remember: 'Knowing where your body is, with your eyes closed.' },
        { kind: 'explore', title: 'Spin on the chair', text: 'Move through time. When does the body lie?', visual: () => h(SpinLab) },
        { kind: 'teach', title: 'Vestibular sense', text: ['In the inner ear, right by the cochlea.', '**Three semicircular canals:** **turning**, one for each direction. Fluid bends the **cupula** with its hair cells.', '**Utricle and saccule:** **tilt** and **straight** speeding up (car, elevator). Small crystals (**otoliths**) pull on a gel.', '**Way:** cranial nerve **VIII** → brainstem → **cerebellum**, and through the thalamus to the cortex.'], remember: 'Canals: turning. Crystals: tilt and straight.' },
        { kind: 'check', question: { id: '6A.4-4a', prompt: 'An elevator starts upward. Who reports it first?', options: ['The saccule', 'The semicircular canals', 'The cochlea', 'The fovea'], answer: 0, why: ['Straight up and down.', 'You aren’t turning.', 'It hears.', 'You see only the door.'] } },
        { kind: 'explore', title: 'Three helpers for standing', text: 'Which can you do without?', visual: () => h(StandLab) },
        { kind: 'mnemonic', title: 'Inner ear', phrase: 'Canals for Carousels, crystals for Cars', parts: [{ cue: 'Carousels', means: 'Turning: semicircular canals' }, { cue: 'Cars', means: 'Straight speeding up and tilt: otoliths in utricle and saccule' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who notices?', intro: 'Match.', pairs: [['You turn your head', 'Semicircular canals'], ['The car brakes', 'Utricle'], ['Your knee is bent', 'Muscle spindles, joints'], ['A tone', 'Organ of Corti']] },
        { kind: 'check', question: { id: '6A.4-4b', prompt: 'Why do some people get sick when they read in a car?', options: ['The eyes report “still”, the inner ear “moving”', 'The book is too near', 'The cochlea is overloaded', 'The canals are empty'], answer: 0, why: ['The reports contradict each other.', 'At home that doesn’t matter.', 'It’s about balance.', 'They are always full.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Other senses', sources: [], note: 'Skin, tongue, nose, balance.' },
    { id: 1, parent: 0, label: 'Touch', sources: [], note: 'Parietal lobe, opposite side.' },
    { id: 2, parent: 1, label: 'Pain', sources: [], note: 'A-delta fast, C slow, gate.' },
    { id: 3, parent: 0, label: 'Taste', sources: [], note: 'Five, each with its own line.' },
    { id: 4, parent: 0, label: 'Smell', sources: [], note: 'GPCR, bulb, no thalamus.' },
    { id: 5, parent: 4, label: 'Pheromones', sources: [], note: 'Within the same species.' },
    { id: 6, parent: 0, label: 'Kinesthetic', sources: [], note: 'Where are my limbs?' },
    { id: 7, parent: 0, label: 'Vestibular', sources: [], note: 'Canals turn, crystals tilt.' },
  ],
  connections: [
    { code: '3A.4', label: 'Biosignaling', why: 'GPCRs in tongue and nose.' },
    { code: '3A.2', label: 'Nerve cell', why: 'Myelin makes the first pain fast.' },
    { code: '6A.3', label: 'Hearing', why: 'The same kind of hair cells next door.' },
    { code: '6B.4', label: 'Memory', why: 'The hippocampus.' },
    { code: '3B.8', label: 'Muscle', why: 'Muscle spindles.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 6A.', 'Scope and key rules follow a point list made from UWorld Behavioral Sciences (chapter 12), your Khan Academy notes, your question set on sensation and perception, and your review sheet. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Two-point values, fiber speeds, the number of smell receptors, the origin of the tongue map, the silk moth and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The gate and the spinning chair are simple models, and the passage data are made up for practice.'],
}
