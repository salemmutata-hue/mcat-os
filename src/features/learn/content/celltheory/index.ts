import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { EdgeLab, FlaskLab, FlaskTable, HistorySteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2B.1 Cell theory: two lessons, in teaching order. */
export const cellTheory: LearnSubtopic = {
  code: '2B.1',
  hook: 'Four sentences hold up all of biology. And a glass flask with a crooked neck proved one of them.',
  passages: [
    {
      id: 'broth',
      title: 'Four flasks of broth',
      text: ['Around 1860, many still believe that life arises by itself in broth, as long as air can get to it. A class repeats the test with four flasks of the same broth. All necks are open to the air (Table 1).'],
      figure: () => h(FlaskTable),
    },
  ],
  lessons: [
    {
      id: '2B.1-1',
      title: 'Little rooms in a cork',
      emoji: '🔬',
      blurb: 'How cells were discovered.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A slice of cork', emoji: '🍾', text: ['London, 1665. Robert **Hooke** cuts a slice of cork as thin as a breath and lays it under his microscope.', 'Tiny empty chambers, wall to wall. They remind him of monks’ rooms: **cells**. He doesn’t know that the residents died long ago.'] },
        { kind: 'animate', title: 'Four looks through the lens', visual: HistorySteps, steps: ['**Hooke:** sees dead cork, only the walls.', '**Van Leeuwenhoek:** better lenses, a drop of water: **living** single cells.', '**Schleiden** (plants) and **Schwann** (animals): **everything** alive is made of cells.', '**Virchow:** diseased cells come from healthy ones. **Every cell comes from a cell.**'] },
        { kind: 'teach', title: 'The theory', text: ['1. **All living things** are made of one or more cells.', '2. The cell is the **basic unit** of structure and function.', '3. **Cells come only from cells.**', '4. Added later: cells carry **DNA** and pass it on when dividing.'], remember: 'All, unit, from cells. Then DNA.' },
        { kind: 'mnemonic', title: 'Who saw what', phrase: 'Hooke hung empty rooms, Leeuwenhoek let them swim', parts: [{ cue: 'Hooke', means: 'Empty rooms in cork' }, { cue: 'Leeuwenhoek', means: 'Living cells in water' }, { cue: 'Two S’s', means: 'Schleiden: plants. Schwann: animals.' }, { cue: 'Virchow', means: 'Every cell from a cell' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Finding and tenet', intro: 'Which sentence does it support?', pairs: [['Plants and animals both show cells', 'All life is made of cells'], ['Diseased cells arise from normal ones', 'Cells come from cells'], ['Daughter cells carry copies of DNA', 'Cells pass on DNA'], ['Half a cell doesn’t survive for long', 'The cell is the basic unit']] },
        { kind: 'check', question: { id: '2B.1-1a', prompt: 'Which part of cell theory is the youngest?', options: ['Cells pass on DNA', 'All life is made of cells', 'Cells come from cells', 'The cell is the basic unit'], answer: 0, why: ['Added in the 20th century.', 'From the 1830s.', 'From the 1850s.', 'From the 1830s.'] } },
      ],
    },
    {
      id: '2B.1-2',
      title: 'The crooked neck',
      emoji: '🦢',
      blurb: 'Pasteur’s test, and what doesn’t fit the theory.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'Where do maggots come from?', emoji: '🪰', text: ['For a long time people were sure: meat makes maggots, mud makes frogs, broth makes germs.', '**Pasteur** wanted to show: there’s always a **parent**. But critics said that boiling spoiled the air. So he needed a flask that lets **air** in, but no **dust**.'] },
        { kind: 'explore', title: 'Your own flask', text: 'Build the flask and let days pass.', visual: () => h(FlaskLab) },
        { kind: 'teach', title: 'What it changed', text: ['**No spontaneous generation** today: even germs have parents.', 'So **disease** can be carried from one to another (**germ theory**), and you can stop it: boil, wash, sterilize.', 'And: whoever wants to understand a body or a tumor looks at the **cell**.'], remember: 'No germ without a parent.' },
        { kind: 'explore', title: 'Does it fit?', text: 'Test four candidates against the four sentences.', visual: () => h(EdgeLab) },
        { kind: 'teach', title: 'Why not viruses?', text: ['**Not made of cells.** They can’t do anything **on their own**.', 'They’re not made by dividing, but **assembled** in a host cell.', 'Some carry **RNA** instead of DNA.', 'That’s why they’re not counted as living. They follow in **2B.5**.'], remember: 'Not a cell, and not made by dividing.' },
        { kind: 'mnemonic', title: 'The experiment', phrase: 'Swans keep their broth clean', parts: [{ cue: 'Swans', means: 'Bent neck: air yes, dust no' }, { cue: 'clean', means: 'Stays clear, so nothing arises by itself' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.1-2a', prompt: 'Why did Pasteur break off the neck of some flasks at the end?', options: ['To show that the broth could still grow germs', 'To let oxygen in', 'To cool the broth', 'To weigh the dust'], answer: 0, why: ['A control: the broth wasn’t ruined, only free of germs.', 'It had been getting in all along.', 'It had long been cold.', 'He wasn’t weighing anything.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Cell theory', sources: [], note: 'Three old sentences, one new one.' },
    { id: 1, parent: 0, label: 'Discovery', sources: [], note: 'Hooke, van Leeuwenhoek.' },
    { id: 2, parent: 0, label: 'All life is made of cells', sources: [], note: 'Schleiden and Schwann.' },
    { id: 3, parent: 0, label: 'Cells from cells', sources: [], note: 'Virchow.' },
    { id: 4, parent: 3, label: 'Swan neck', sources: [], note: 'Pasteur: no spontaneous generation.' },
    { id: 5, parent: 0, label: 'DNA is passed on', sources: [], note: 'The later addition.' },
    { id: 6, parent: 0, label: 'Doesn’t fit: viruses', sources: [], note: 'Not cells, need a host.' },
  ],
  connections: [
    { code: '2B.2', label: 'Prokaryotic cells', why: 'The simplest cells that fit the theory.' },
    { code: '2B.5', label: 'Viruses', why: 'The ones that don’t fit.' },
    { code: '2C.1', label: 'Mitosis', why: 'How a cell comes from a cell.' },
    { code: '1B.1', label: 'Nucleic acids', why: 'What is passed on.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2B.', 'Written with a point list from your Kaplan Biology book (chapter 1) in your Google Drive. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Schleiden, Schwann, the details of Pasteur’s flasks and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
