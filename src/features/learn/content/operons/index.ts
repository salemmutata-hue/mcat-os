import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { DiauxieLab, LacBoard, StrainTable, TrpLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.8 Control of gene expression in prokaryotes: two lessons, in teaching order. */
export const operons: LearnSubtopic = {
  code: '1B.8',
  hook: 'A bacterium has no brain, yet it decides what to eat first. With one brake and one gas pedal.',
  passages: [
    {
      id: 'strains',
      title: 'Three strange strains',
      text: ['A lab finds three E. coli strains, each with one mutation in the control of the lac operon. It grows them under different conditions and measures β-galactosidase (Table 1).', 'In a second experiment each strain gets a plasmid with a healthy lacI gene and is measured without sugar in the medium.'],
      figure: () => h(StrainTable),
    },
  ],
  lessons: [
    {
      id: '1B.8-1',
      title: 'Glucose first, please',
      emoji: '🥛',
      blurb: 'The lac operon: a brake and a gas pedal.',
      covers: [0, 2],
      slides: [
        { kind: 'story', title: 'The buffet', emoji: '🍽️', text: ['There’s pizza, and in a corner there are **nuts in hard shells**. You start with the pizza. For the nuts you’d need a **nutcracker**, and nobody builds one without need.', 'For E. coli, **glucose** is the pizza and **lactose** the nuts. The nutcracker is an enzyme. It is built only when **there are nuts** and **the pizza is gone**.', 'In 1961 **Jacob and Monod** worked out how a cell without a brain can do this.'] },
        { kind: 'teach', title: 'The parts of an operon', text: ['An **operon** is several genes with **one** shared switch, read as **one** mRNA (polycistronic).', '• **Promoter:** polymerase docks here.', '• **Operator:** the parking place for the **repressor**, just behind it.', '• **lacZ:** β-galactosidase, splits lactose.', '• **lacY:** permease, lets lactose in.', '• **lacA:** a transacetylase, a side role.', 'Separately: **lacI** makes the repressor, all the time, from its own promoter.'], remember: 'Promoter, operator, genes: P, O, Z, Y, A.' },
        { kind: 'explore', title: 'The switchboard', text: 'Try all four combinations. Which one gives a lot?', visual: () => h(LacBoard) },
        { kind: 'teach', title: 'Two questions, two proteins', text: ['**Question 1: is there lactose?** Some of it turns into **allolactose**. It binds the **repressor**, which lets go of the operator. **Brake off.**', '**Question 2: is glucose missing?** Then **cAMP** rises, binds **CAP**, and CAP helps polymerase to dock. **Gas on.**', 'The brake is **negative** control, the gas **positive** control.', 'Glucose also blocks the lactose permease, so little lactose gets in.'], remember: 'Little glucose, much cAMP.' },
        { kind: 'check', question: { id: '1B.8-1a', prompt: 'What does lactose do in the end?', options: ['It takes the brake off', 'It steps on the gas', 'It raises cAMP', 'It breaks the operator'], answer: 0, why: ['Through allolactose and the repressor.', 'That is cAMP with CAP.', 'Missing glucose does that.', 'It changes no DNA.'] } },
        { kind: 'explore', title: 'The pause in the middle', text: 'Bacteria get both sugars. Watch the growth curve.', visual: () => h(DiauxieLab) },
        { kind: 'mnemonic', title: 'CAP and the brake', phrase: 'Hungry? Put on your CAP and take the lac lock off', parts: [{ cue: 'Hungry', means: 'Low glucose, high cAMP' }, { cue: 'CAP on', means: 'CAP binds, positive control' }, { cue: 'lock off', means: 'Allolactose removes the repressor' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.8-1b', prompt: 'No glucose, no lactose. What sits on the DNA?', options: ['CAP and the repressor: off', 'Neither: low', 'Only CAP: high', 'Only the repressor: high'], answer: 0, why: ['The gas is pressed, but the brake holds.', 'That is glucose plus lactose.', 'That needs lactose.', 'With a repressor it is off.'] } },
      ],
    },
    {
      id: '1B.8-2',
      title: 'The mirror and the mutants',
      emoji: '🪞',
      blurb: 'trp, four kinds of control, and detective work.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The bakery', emoji: '🥖', text: ['A bakery bakes until the shelf is **full**. Then the shelf itself says: enough. When bread is sold, the oven goes on again.', 'That’s how a cell handles things it **makes itself**, such as **tryptophan**. The product turns off its own production.'] },
        { kind: 'explore', title: 'The trp operon', text: 'Fill the shelf.', visual: () => h(TrpLab) },
        { kind: 'teach', title: 'Inducible or repressible', text: ['**lac = inducible:** normally **off**. For **breaking down** food. The substance turns it **on**.', '**trp = repressible:** normally **on**. For **building**. The product turns it **off**.', 'Both use a **repressor**, so both are **negative** control.', 'trp has a second brake: **attenuation**. If there’s much Trp, the ribosome races through a short leader, the mRNA folds into a stop hairpin, and transcription breaks off early. This works only where transcription and translation run **at the same time**, so in bacteria.'], remember: 'Break down: on when needed. Build: off when full.' },
        { kind: 'check', question: { id: '1B.8-2a', prompt: 'An operon makes the enzymes for building histidine. What do you expect?', options: ['Repressible, histidine turns it off', 'Inducible, histidine turns it on', 'Always at full strength', 'Lactose turns it on'], answer: 0, why: ['Building, like trp.', 'That would waste energy.', 'Not when there’s enough.', 'That is lac.'] } },
        { kind: 'bubbles', title: 'Negative or positive?', rounds: [{ target: 'Tap everything that is NEGATIVE control', hits: ['lac repressor on the operator', 'trp repressor with Trp', 'A bound protein blocks polymerase'], misses: ['CAP with cAMP', 'An activator helps polymerase'], lesson: 'Ask only: does the BOUND protein help or hinder? Not whether the gene is on in the end.' }] },
        { kind: 'explore', title: 'Break the switch', text: 'Choose a mutation, then try the sugars.', visual: () => h(LacBoard, { mutants: true }) },
        { kind: 'teach', title: 'Cis or trans?', text: ['A favorite question: a second, healthy copy is added. Does it help?', '**Protein broken (lacI):** yes. A protein swims to every operon in the cell. It acts in **trans**.', '**DNA site broken (operator, promoter):** no. A site acts only on the genes **next to it**. It acts in **cis**.'], remember: 'Proteins travel, sites don’t.' },
        { kind: 'mnemonic', title: 'lac and trp', phrase: 'LACtose Lets it go, TRyPtophan TRiPs it up', parts: [{ cue: 'Lets it go', means: 'Repressor off the operator, lac on' }, { cue: 'TRiPs it up', means: 'Repressor onto the operator, trp off' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.8-2b', prompt: 'A cell has a broken operator. A healthy operator is added on a plasmid, without genes behind it. Does it help?', options: ['No, it can’t control genes on the chromosome', 'Yes, it swims to the chromosome', 'Yes, it makes a repressor', 'No, because plasmids are RNA'], answer: 0, why: ['Sites act in cis.', 'It is a piece of the ring.', 'lacI does that.', 'They are DNA.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Operon', sources: [], note: 'One switch, several genes, one mRNA.' },
    { id: 1, parent: 0, label: 'lac', sources: [], note: 'Inducible. Breaking down lactose.' },
    { id: 2, parent: 1, label: 'Repressor', sources: [], note: 'Brake. Allolactose removes it.' },
    { id: 3, parent: 1, label: 'CAP and cAMP', sources: [], note: 'Gas. Little glucose.' },
    { id: 4, parent: 0, label: 'trp', sources: [], note: 'Repressible. Trp is the corepressor.' },
    { id: 5, parent: 0, label: 'Mutants', sources: [], note: 'Site: cis. Protein: trans.' },
  ],
  connections: [
    { code: '1B.5', label: 'Transcription', why: 'Promoter and polymerase.' },
    { code: '1B.9', label: 'Control in eukaryotes', why: 'The same idea with many more parts.' },
    { code: '1A.5', label: 'Control of enzyme activity', why: 'Feedback, but on finished enzymes.' },
    { code: '5D.6', label: 'Carbohydrates', why: 'Lactose is galactose plus glucose.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope, the four-state table and the mutant puzzles follow a point list made from your Examkrackers Biology pp. 30–31, your class slides, your notes and your cell biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Attenuation, the block of permease by glucose, cis and trans tests, IPTG and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice, and enzyme amounts in the drawings are rough comparisons.'],
}
