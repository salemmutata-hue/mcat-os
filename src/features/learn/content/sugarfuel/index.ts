import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BranchSteps, BreakLab, BreathTable, FamilyLab, RingLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1D.2 Carbohydrates: two short lessons that bring 5D.6 to metabolism. */
export const sugarfuel: LearnSubtopic = {
  code: '1D.2',
  hook: 'Wood and bread are made of the same sugar. One little turn decides whether it’s dinner or a table.',
  passages: [
    {
      id: 'breath',
      title: 'What the breath gives away',
      text: ['Three people drink water with 25 g of glucose on one day and with 25 g of lactose on another. Two hours later, the hydrogen in their breath is measured (Table 1). Human cells make no H₂.'],
      figure: () => h(BreathTable),
    },
  ],
  lessons: [
    {
      id: '1D.2-1',
      title: 'Reading a sugar’s passport',
      emoji: '🪪',
      blurb: 'Names, D and L, epimers, rings and anomers. A refresher of 5D.6.',
      covers: [0, 1, 2, 3, 4, 6],
      slides: [
        { kind: 'story', title: 'The wrong key', emoji: '🔑', text: ['Two keys, alike as twins. One notch is on the **other side**. Only one opens your door.', 'Glucose and galactose are like this. **One** OH group is turned, and a cell needs a whole set of enzymes to make one into the other.'] },
        { kind: 'explore', title: 'Spot the difference', text: 'Compare each sugar with glucose.', visual: () => h(FamilyLab) },
        { kind: 'teach', title: 'The passport', text: ['**Number of carbons:** triose 3, pentose 5, hexose 6.', '**C=O:** at the end = **aldose**, at C2 = **ketose**.', '**D or L:** look at the chiral carbon **farthest** from the C=O. OH on the right: **D**. Nearly all sugars in you are D.', '**Epimers:** differ at **one** center. Mannose C**2**, galactose C**4**.', '**Enantiomers:** differ at **all**.'], remember: 'Name = C=O type + number of carbons.' },
        { kind: 'explore', title: 'Close the ring', text: 'The new OH on C1 can go two ways.', visual: () => h(RingLab) },
        { kind: 'check', question: { id: '1D.2-1a', prompt: 'How many chiral centers does open-chain glucose have?', options: ['4', '6', '5', '1'], answer: 0, why: ['C2 to C5. C1 and C6 have none.', 'The ends don’t count.', 'That is in the ring: C1 joins.', 'That is glyceraldehyde.'] } },
        { kind: 'mnemonic', title: 'Epimers', phrase: 'Man-2-se and Gal-4-ctose', parts: [{ cue: 'Man-2', means: 'Mannose: epimer of glucose at C2' }, { cue: 'Gal-4', means: 'Galactose: epimer of glucose at C4' }], note: HOOK_NOTE },
        { kind: 'match', title: 'Who is it?', intro: 'Match sugar and description.', pairs: [['Glucose', 'Aldohexose, blood sugar'], ['Fructose', 'Ketohexose'], ['Ribose', 'Aldopentose'], ['Galactose', 'C4 epimer of glucose']] },
        { kind: 'check', question: { id: '1D.2-1b', prompt: 'α- and β-glucose turn into each other in water because', options: ['the ring opens and closes again', 'an enzyme cuts C6', 'the D becomes an L', 'glucose is oxidized'], answer: 0, why: ['And on closing, the OH can land up or down.', 'It needs none.', 'That never happens here.', 'No electrons are lost.'] } },
      ],
    },
    {
      id: '1D.2-2',
      title: 'Bread, wood and milk',
      emoji: '🥖',
      blurb: 'Disaccharides, polysaccharides and how the links are cut.',
      covers: [5, 7, 8],
      slides: [
        { kind: 'story', title: 'Why cows eat grass', emoji: '🐄', text: ['A meadow is full of **glucose**. As much as a bakery! But you’d starve on it.', 'Even the cow can’t do it alone. In her stomachs live **microbes** that own the right scissors.', 'You lack just one enzyme.'] },
        { kind: 'explore', title: 'Which link, which scissors?', text: 'Green can be digested, red can’t.', visual: () => h(BreakLab) },
        { kind: 'teach', title: 'Two become one', text: ['A **glycosidic bond** joins the anomeric carbon with an OH of the other sugar. Water leaves.', '**Hydrolysis** puts water back and cuts it.', '**Maltose** = 2 glucose. **Lactose** = galactose + glucose. **Sucrose** = glucose + fructose.', 'If an anomeric carbon stays free, the sugar is **reducing**. Sucrose isn’t.'], remember: 'Joining: water out. Cutting: water in.' },
        { kind: 'animate', title: 'Why glycogen has branches', visual: BranchSteps, steps: ['Enzymes work only at the **ends**. With one end, it takes forever.', '**α-1,6** links make branches about every 10 glucoses.', 'You flee from a dog: thousands of ends give glucose **at the same time**.'] },
        { kind: 'teach', title: 'The three big ones', text: ['**Starch** (plants): amylose without, amylopectin with some branches.', '**Glycogen** (animals): **many** branches. Liver and muscle.', '**Cellulose** (plant walls): **β-1,4**, straight threads that lie tightly side by side.', 'In food, **amylase** cuts starch with **water**. In the cell, glycogen is cut with **phosphate** (1D.4).'], remember: 'α: food. β: wood. (Milk sugar is the exception.)' },
        { kind: 'check', question: { id: '1D.2-2a', prompt: 'After weeks without milk, someone gets cramps from a glass of it. The likely reason is', options: ['little lactase in the small intestine', 'too little amylase', 'an allergy to glucose', 'too much insulin'], answer: 0, why: ['Many adults make less of it. Uncut lactose reaches the bacteria.', 'Milk has no starch.', 'There’s no such thing here.', 'It doesn’t cause cramps.'] } },
        { kind: 'mnemonic', title: 'Alpha and beta', phrase: 'Alpha: edible. Beta: bark', parts: [{ cue: 'Alpha: edible', means: 'α links in starch and glycogen: digestible' }, { cue: 'Beta: bark', means: 'β-1,4 in cellulose: no fuel for us' }], note: HOOK_NOTE },
        { kind: 'bubbles', title: 'What contains glucose?', rounds: [{ target: 'Tap everything that contains GLUCOSE', hits: ['Lactose', 'Sucrose', 'Maltose', 'Cellulose', 'Glycogen'], misses: ['Ribose', 'Free fructose', 'Free galactose'], lesson: 'Even wood is glucose, only linked differently.' }] },
        { kind: 'check', question: { id: '1D.2-2b', prompt: 'Which sugars come out when sucrose is cut?', options: ['Glucose and fructose', 'Two glucoses', 'Glucose and galactose', 'Two fructoses'], answer: 0, why: ['Table sugar.', 'That is maltose.', 'That is lactose.', 'No.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Sugars', sources: [], note: 'Fuel and building material.' },
    { id: 1, parent: 0, label: 'Names', sources: [], note: 'Aldose or ketose, carbons, D or L.' },
    { id: 2, parent: 1, label: 'Epimers', sources: [], note: 'Mannose C2, galactose C4.' },
    { id: 3, parent: 0, label: 'Rings', sources: [], note: 'α down, β up.' },
    { id: 4, parent: 0, label: 'Pairs', sources: [], note: 'Maltose, lactose, sucrose.' },
    { id: 5, parent: 0, label: 'Chains', sources: [], note: 'Starch, glycogen, cellulose.' },
  ],
  connections: [
    { code: '5D.6', label: 'Carbohydrates', why: 'The full lessons on structure.' },
    { code: '1D.3', label: 'Glycolysis', why: 'Where the sugars go next.' },
    { code: '1D.4', label: 'Regulation', why: 'Glycogen, built and broken.' },
    { code: '1A.4', label: 'Enzymes', why: 'Why one enzyme takes only one link.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1D.', 'These two lessons are a refresher of 5D.6 and point to it. Scope follows the same point list, made from your slides and question sets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The breath test, lactase in adults, the cow’s microbes and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
