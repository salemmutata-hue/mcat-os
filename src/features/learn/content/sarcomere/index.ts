import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BandLab, CalciumLab, CrossSteps, SkinTable, SlideLab, TensionLab, WhoLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 3B.9 Muscle cell: three lessons, in teaching order. */
export const sarcomere: LearnSubtopic = {
  code: '3B.9',
  hook: 'When you lift a cup, nothing inside gets shorter. Billions of threads slide past each other.',
  passages: [
    {
      id: 'skin',
      title: 'Fibers without a skin',
      text: ['A detergent removes the membrane and SR from muscle fibers; the filaments stay in order. The fibers are put into different baths. The team measures how much they shorten, and how hard they resist when you pull on them (stiffness, Table 1).'],
      figure: () => h(SkinTable),
    },
  ],
  lessons: [
    {
      id: '3B.9-1',
      title: 'Threads that slide',
      emoji: '🧵',
      blurb: 'The sarcomere, its bands, and why nothing gets shorter.',
      covers: [0, 1, 3],
      slides: [
        { kind: 'story', title: 'Two hairbrushes', emoji: '🪮', text: ['Push two **hairbrushes** into each other, bristles first. Together they get shorter. But no bristle has shrunk.', 'That’s the whole secret: **sliding filaments**.'] },
        { kind: 'explore', title: 'Pull it together', text: 'What stays, what shrinks?', visual: () => h(SlideLab) },
        { kind: 'explore', title: 'Name the stretch', text: 'Five names.', visual: () => h(BandLab) },
        { kind: 'explore', title: 'Not too short, not too long', text: 'Where is it strongest?', visual: () => h(TensionLab) },
        { kind: 'teach', title: 'A very special cell', text: ['A skeletal muscle fiber arises from **many cells** that fuse. So it has **many nuclei**, pushed to the edge.', 'Inside: **myofibrils**, side by side, each a chain of **sarcomeres**. The aligned bands make the **stripes**.', 'In between: **SR**, T tubules, glycogen, and in **red** fibers lots of **mitochondria** and **myoglobin**.'], remember: 'Sarcolemma, sarcoplasm, sarcomere: “sarco” is flesh.' },
        { kind: 'mnemonic', title: 'Bands', phrase: 'dArk A stays, lIght I shrinks, H is Halfway', parts: [{ cue: 'dArk', means: 'A band: thick filaments, constant' }, { cue: 'lIght', means: 'I band: only thin, shrinks' }, { cue: 'Halfway', means: 'H zone: in the middle, only thick, shrinks' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.9-1a', prompt: 'Under the microscope a muscle’s I band and H zone have almost vanished. What’s true?', options: ['It’s strongly contracted', 'It’s strongly stretched', 'Its myosin has dissolved', 'It’s smooth muscle'], answer: 0, why: ['The filaments overlap almost completely.', 'Then both would be wide.', 'Then the A band would be gone.', 'That has no bands.'] } },
      ],
    },
    {
      id: '3B.9-2',
      title: 'Row, let go, row again',
      emoji: '🚣',
      blurb: 'The cross-bridge cycle, step by step.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Hand over hand', emoji: '🪢', text: ['You’re hauling in a rope: grab, pull, **let go**, reach forward, grab. If you never let go, you’d only get one pull.', 'A myosin head does that about five times a second. And the strange thing is: it needs a new **ATP** to **let go**. Splitting that ATP then cocks the head for the next pull.'] },
        { kind: 'animate', title: 'One stroke', visual: CrossSteps, steps: ['ATP has been **split**. ADP and phosphate are still sitting on the head. It’s **cocked**.', 'Sites open? The head binds: a **cross-bridge**.', '**Phosphate** leaves, the head tips over. Watch the arrow on actin.', '**ADP** leaves. Without new ATP it stays like this.', '**ATP binds**, the head lets go. Splitting it cocks the head again. Next round.'] },
        { kind: 'match', title: 'What triggers what?', intro: 'Pair them.', pairs: [['ATP binds', 'Head lets go'], ['ATP is split', 'Head is cocked'], ['Phosphate leaves', 'Power stroke'], ['No ATP at all', 'Rigor: stuck']] },
        { kind: 'teach', title: 'Three bills', text: ['A contraction costs ATP in three places:', '**Myosin** heads.', '**SERCA**, which pumps Ca²⁺ back.', 'The **Na⁺/K⁺ pump**, which gets the membrane ready again.'], remember: 'Pulling costs, and so does relaxing.' },
        { kind: 'mnemonic', title: 'The cycle', phrase: 'Phosphate leaves: Power. ATP Arrives: Apart.', parts: [{ cue: 'Power', means: 'Power stroke when P leaves' }, { cue: 'Apart', means: 'Head lets go when ATP binds' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.9-2a', prompt: 'You take away all ATP in the middle of a contraction. In which state do the heads end up?', options: ['Bound to actin', 'Loose and soft', 'Cocked', 'Broken down'], answer: 0, why: ['Letting go needs ATP.', 'That needs ATP.', 'That needs splitting of ATP.', 'Not right away.'] } },
      ],
    },
    {
      id: '3B.9-3',
      title: 'The calcium key',
      emoji: '🔑',
      blurb: 'Troponin, tropomyosin, and the switch.',
      covers: [4, 5],
      slides: [
        { kind: 'story', title: 'Covered outlets', emoji: '🔌', text: ['For a toddler you cover all the sockets. Everything has **power**, but nothing can be plugged in.', 'In a resting muscle the heads are cocked and ready. But there’s a **cover** on every socket.'] },
        { kind: 'explore', title: 'Turn the key', text: 'Raise calcium. Then try smooth muscle.', visual: () => h(CalciumLab) },
        { kind: 'explore', title: 'Who’s who?', text: 'Six proteins.', visual: () => h(WhoLab) },
        { kind: 'teach', title: 'On and off', text: ['**On:** signal in the T tubule, a sensor there opens the **ryanodine channel** of the SR, Ca²⁺ rushes out, binds **troponin**, **tropomyosin** moves.', '**Off:** no signal, the channel closes, **SERCA** pumps Ca²⁺ back.', '**Heart:** a little Ca²⁺ from **outside** opens the SR.', '**Smooth:** **calmodulin** instead of troponin. The switch is on **myosin**.'], remember: 'Calcium doesn’t give strength. It gives permission.' },
        { kind: 'mnemonic', title: 'Two similar names', phrase: 'TropoNIN is the NIb that takes calcium, tropoMYOsin hides MYOsin’s seat', parts: [{ cue: 'NIN', means: 'Troponin: binds Ca²⁺' }, { cue: 'MYO', means: 'Tropomyosin: covers myosin’s sites on actin' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '3B.9-3a', prompt: 'After a heart attack doctors look for troponin in the blood. Why does that make sense?', options: ['Dying heart cells leak their contents', 'The liver makes it under stress', 'It dissolves clots', 'It’s a hormone'], answer: 0, why: ['And the heart has its own version of it.', 'It’s a muscle protein.', 'No.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Sarcomere', sources: [], note: 'Z to Z.' },
    { id: 1, parent: 0, label: 'Filaments', sources: [], note: 'Myosin thick, actin thin. They slide.' },
    { id: 2, parent: 1, label: 'Bands', sources: [], note: 'A stays, I and H shrink.' },
    { id: 3, parent: 0, label: 'Cycle', sources: [], note: 'P leaves: stroke. ATP comes: off.' },
    { id: 4, parent: 0, label: 'Switch', sources: [], note: 'Ca²⁺, troponin, tropomyosin.' },
    { id: 5, parent: 4, label: 'Smooth', sources: [], note: 'Calmodulin, kinase.' },
  ],
  connections: [
    { code: '3B.8', label: 'Muscle system', why: 'Where the signal comes from.' },
    { code: '2A.3', label: 'Cytoskeleton', why: 'Actin and motors in every cell.' },
    { code: '1A.3', label: 'Protein function', why: 'Myosin as a motor protein.' },
    { code: '3B.2', label: 'Circulatory system', why: 'Stretch and strength of the heart.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 3B.', 'Written with a point list from your musculoskeletal answers and your Princeton and UWorld biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Filament lengths, strokes per second, the calcium curve, troponin after a heart attack and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
