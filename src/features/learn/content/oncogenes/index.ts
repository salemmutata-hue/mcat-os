import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { DeathLab, DoorsLab, GeneLab, HitLab, KillTable, PedalLab, TidySteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2C.2 Biosignaling, oncogenes and apoptosis: two lessons, in teaching order. */
export const oncogenes: LearnSubtopic = {
  code: '2C.2',
  hook: 'Every cell of yours has a gas pedal, a brake and an emergency exit. Cancer needs trouble with all three.',
  passages: [
    {
      id: 'kill',
      title: 'Two ways to die',
      text: ['Researchers add Fas ligand to human cells, or damage their DNA with UV light. After a day they count the dead cells. Lines P and Q each lack **one** protein of the death program. Drug Z is new (Table 1).'],
      figure: () => h(KillTable),
    },
  ],
  lessons: [
    {
      id: '2C.2-1',
      title: 'Gas and brake',
      emoji: '🏎️',
      blurb: 'Oncogenes and tumor suppressors.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A car at the top of the hill', emoji: '🚙', text: ['The gas pedal **sticks**. Bad, but you’ve got brakes. Two of them, even: foot and hand.', 'One brake fails. Unpleasant. Only when the **second** goes too does it get truly dangerous.'] },
        { kind: 'explore', title: 'Break something', text: 'What’s enough for the car to run away?', visual: () => h(PedalLab) },
        { kind: 'teach', title: 'Two kinds of genes', text: ['**Proto-oncogene:** the normal gas pedal (RAS, MYC, HER2). A **gain** turns it into an **oncogene**: a point mutation, too many copies, or a new, stronger switch. **One** copy is enough.', '**Tumor suppressor:** the brake (**p53, Rb**, BRCA). Needs a **loss**, usually of **both** copies.', 'Along the whole signal chain things can stick: growth factor, receptor, RAS, transcription factor (**3A.4**).'], remember: 'Gas: one gained. Brake: two lost.' },
        { kind: 'explore', title: 'Two hits', text: 'Compare two children.', visual: () => h(HitLab) },
        { kind: 'teach', title: 'Two famous guards', text: ['**Rb:** guards the door to S (**2C.1**). Inherited loss of one copy: eye tumors (retinoblastoma) already in small children.', '**p53:** the “guardian of the genome”. Pause, repair, or apoptosis. Changed in about **half** of all cancers.', '**HPV** takes away both: **E6** removes p53, **E7** ties up Rb. That’s why the vaccine prevents cancer.'], remember: 'E6: p53. E7: Rb.' },
        { kind: 'explore', title: 'Which kind?', text: 'Sort five.', visual: () => h(GeneLab) },
        { kind: 'mnemonic', title: 'HPV', phrase: 'Six takes P, seven takes R: in alphabetical order', parts: [{ cue: 'Six takes P', means: 'E6 removes p53' }, { cue: 'seven takes R', means: 'E7 ties up Rb' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.2-1a', prompt: 'In a tumor, one copy of a gene has a single changed base, the other copy is healthy. The protein works constantly. The gene is now', options: ['an oncogene', 'a lost tumor suppressor', 'a proto-oncogene', 'a pseudogene'], answer: 0, why: ['A gain, one copy is enough.', 'That would be a loss of both.', 'That was before.', 'It’s very active.'] } },
      ],
    },
    {
      id: '2C.2-2',
      title: 'The emergency exit',
      emoji: '🚪',
      blurb: 'Apoptosis and necrosis.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'Closing the shop', emoji: '📦', text: ['One shop closes properly: everything into boxes, labels on, the neighbors take the boxes away. The next morning you hardly notice.', 'Another shop **burns down**. Shards on the street, smoke, sirens. Both are gone. But the neighborhood remembers only one.'] },
        { kind: 'animate', title: 'Tidy or messy', visual: TidySteps, steps: ['Two cells are about to die.', '**Apoptosis** shrinks, the nucleus condenses. **Necrosis** swells.', 'Left: wrapped packages (**blebs**, apoptotic bodies). Right: the membrane bursts.', 'Left: neighbors and macrophages eat the packages. Right: contents leak, **inflammation**.'] },
        { kind: 'explore', title: 'Two doors', text: 'Look at both.', visual: () => h(DoorsLab) },
        { kind: 'teach', title: 'The path', text: ['**Outer:** death ligand (**Fas ligand, TNF**), death receptor, **caspase 8**.', '**Inner:** DNA damage or stress, p53, **cytochrome c** leaks from the mitochondrion, **apoptosome**, **caspase 9**.', 'Both end at the **executioner caspases**. They lie ready as **procaspases** and are switched on by cutting. One switches on many: a **cascade**.', '**Bcl-2** keeps the mitochondrion sealed. Losing contact with neighbors can start apoptosis, too.'], remember: 'Outside 8, inside 9, both end the same.' },
        { kind: 'explore', title: 'Which death?', text: 'Sort five.', visual: () => h(DeathLab) },
        { kind: 'mnemonic', title: 'Caspases', phrase: 'Eight at the gate, nine down the mine', parts: [{ cue: 'Eight at the gate', means: 'Caspase 8: from outside, at the membrane' }, { cue: 'nine down the mine', means: 'Caspase 9: from inside, from the mitochondrion' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2C.2-2a', prompt: 'You inject cytochrome c into the cytosol of a healthy cell. What happens?', options: ['Apoptosis', 'Necrosis with inflammation', 'Mitosis', 'Nothing, it belongs there'], answer: 0, why: ['It builds the apoptosome.', 'The program runs tidily.', 'No.', 'It belongs in the mitochondrion.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Grow or die', sources: [], note: 'Gas, brake, exit.' },
    { id: 1, parent: 0, label: 'Oncogene', sources: [], note: 'Gain, one copy.' },
    { id: 2, parent: 0, label: 'Tumor suppressor', sources: [], note: 'Loss, both copies.' },
    { id: 3, parent: 2, label: 'p53 and Rb', sources: [], note: 'HPV: E6 and E7.' },
    { id: 4, parent: 0, label: 'Apoptosis', sources: [], note: 'Tidy, no inflammation.' },
    { id: 5, parent: 4, label: 'Two doors', sources: [], note: '8 from outside, 9 from inside.' },
    { id: 6, parent: 0, label: 'Necrosis', sources: [], note: 'Bursts, inflammation.' },
  ],
  connections: [
    { code: '2C.1', label: 'Mitosis', why: 'The checkpoints that fail.' },
    { code: '1B.9', label: 'Control in eukaryotes', why: 'Cancer genes from the DNA side.' },
    { code: '3A.4', label: 'Biosignaling', why: 'RAS and receptors.' },
    { code: '1D.7', label: 'Oxidative phosphorylation', why: 'Cytochrome c’s day job.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2C.', 'Written with a point list from your Kaplan, UWorld, Examkrackers, McGraw-Hill and Princeton biology books. The finished lessons were compared with that list, and every answer key was worked by hand.', 'The name E6, Bcl-2, BRCA, caspase numbers, the share of cancers with changed p53 and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
