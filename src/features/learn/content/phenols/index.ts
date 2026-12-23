import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { ChargeSteps, NitroLab, QuinoneSteps, QuinoneTables, RedoxLadder, ShuttleSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 5D.11 Phenols: two lessons, in teaching order. */
export const phenols: LearnSubtopic = {
  code: '5D.11',
  hook: 'Put an OH on a benzene ring, and it becomes a taxi for electrons. Every breath you take runs on it.',
  passages: [
    {
      id: 'tail',
      title: 'What the tail is for',
      text: [
        'Ubiquinone has a quinone head and a tail of 50 carbons. Researchers first measured how the reduction potential of a simple quinone changes with pH (Table 1).',
        'Then they built vesicles with complexes I and III in the membrane and added NADH. They compared three compounds as carriers between the complexes, and measured how much of each was found in the water instead of the membrane (Table 2).',
      ],
      figure: () => h(QuinoneTables),
    },
  ],
  lessons: [
    {
      id: '5D.11-1',
      title: 'An OH on a ring',
      emoji: '💍',
      blurb: 'Why phenol is not just another alcohol.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The smell of clean', emoji: '🧼', text: ['In 1865, the surgeon Joseph Lister soaked bandages in **carbolic acid** and saved many patients from infected wounds. Carbolic acid is **phenol**.', 'An alcohol called an acid? The name is fair. Phenol gives away its H⁺ about a **million times** more easily than ethanol.'] },
        { kind: 'animate', title: 'Where the charge goes', visual: ChargeSteps, steps: ['Phenol without its H⁺ is a **phenoxide**. The O⁻ touches the ring.', 'A lone pair of O moves in, and the minus appears at an **ortho** carbon.', 'Then at the **para** carbon.', 'Then at the other **ortho** carbon. Four places share one charge. **Meta never gets any.**'] },
        { kind: 'teach', title: 'Phenol against alcohol', text: ['• **pKa 10** against about 16', '• **NaOH** turns phenol fully into phenoxide. **NaHCO₃** is too weak.', '• **SN1 and SN2 don’t work** at the ring carbon: it is sp², and nothing can come from behind.', '• **Oxidation gives a quinone**, not an aldehyde or ketone.', '**Pushers and pullers** on any ring: an atom with a **lone pair** next to the ring pushes (OH, OR, NH₂). A group with a **C=O, C≡N or NO₂** pulls.', '**Names:** two OH groups: ortho is **catechol**, meta is **resorcinol**, para is **hydroquinone**. With a CH₃ it is a **cresol**.', '**In your body:** tyrosine (pKa about 10), dopamine and adrenaline (catechols), estrogens and thyroid hormone.'], remember: 'Phenol: a ring that shares.' },
        { kind: 'explore', title: 'Add a nitro group', text: 'Compare ortho, meta and para. Which place helps least?', visual: () => h(NitroLab) },
        { kind: 'teach', title: 'Who helps, who doesn’t', text: ['A **nitro** group at **ortho or para** sits right where the charge arrives. It takes the charge onto its own oxygens: **much more acidic**.', 'At **meta** it only pulls through the bonds: a **little** more acidic.', '**Pushing** groups (CH₃, OCH₃ at para) make phenol a bit less acidic.', '4-Nitrophenoxide is **yellow**. Many enzyme tests use this color.'], remember: 'Ortho and para share the charge. Meta only watches.' },
        { kind: 'mnemonic', title: 'Catechol, resorcinol, hydroquinone', phrase: 'CATs sit side by side, RESt keeps one seat free, HYDRants stand at opposite ends', parts: [{ cue: 'CAT', means: 'Catechol: 1,2 (ortho)' }, { cue: 'RES', means: 'Resorcinol: 1,3 (meta)' }, { cue: 'HYDR', means: 'Hydroquinone: 1,4 (para)' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.11-1a', prompt: 'Why is 4-nitrophenol more acidic than 3-nitrophenol?', options: ['At position 4, the nitro group can take up the charge by resonance', 'At position 4, it is closer to the OH', 'At position 3, it pushes electrons', '3-Nitrophenol has no OH'], answer: 0, why: ['The charge arrives at ortho and para, never at meta.', 'It is farther away.', 'It pulls there too, only less.', 'It has one.'] } },
      ],
    },
    {
      id: '5D.11-2',
      title: 'Two electrons at once',
      emoji: '🚕',
      blurb: 'Hydroquinone, quinone and the taxi in your mitochondria.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The brown apple', emoji: '🍎', text: ['Cut an apple, and it turns brown. An enzyme in the apple oxidizes **phenols** with oxygen from the air. **Quinones** form, and they join to brown pigments. Lemon juice stops it.', 'The same change, from phenol to quinone and back, runs in your mitochondria all day. Only there it is perfectly controlled.'] },
        { kind: 'animate', title: 'From hydroquinone to quinone', visual: QuinoneSteps, steps: ['**Hydroquinone** has two OH groups in para position.', 'It can give one electron and one H⁺. A **semiquinone** forms, a radical calmed by the ring.', 'It gives the second pair. The **quinone** has two C=O groups. In total: **2 electrons and 2 H⁺**. Each of these carbons went from one bond to O to two. **Catechol** (ortho) can do the same, **resorcinol** (meta) can’t. Every step can go back.'] },
        { kind: 'check', question: { id: '5D.11-2a', prompt: 'A quinone turns into a hydroquinone. What has happened to it?', options: ['It was reduced: it took up 2 e⁻ and 2 H⁺', 'It was oxidized: it lost 2 e⁻', 'It was hydrated', 'It lost two oxygens'], answer: 0, why: ['And its ring is aromatic again.', 'That is the other way.', 'No water was added.', 'Both are still there, as OH.'] } },
        { kind: 'animate', title: 'The taxi in the membrane', intro: 'Ubiquinone, also called coenzyme Q or Q10.', visual: ShuttleSteps, steps: ['**Complex I** (from NADH) or **complex II** (from FADH₂) hands two electrons to ubiquinone. With two H⁺ from the matrix it becomes **ubiquinol**, QH₂.', 'Its long tail of isoprene units (5D.5) keeps it in the membrane, where it moves freely.', '**Complex III** takes the electrons **one by one** and passes them to cytochrome c. The H⁺ go to the other side of the membrane.', 'Empty again, ubiquinone swims back. So it moves **electrons and H⁺** at the same time.'] },
        { kind: 'explore', title: 'Which way do electrons flow?', text: 'Choose who gives and who takes. Look at the reduction potentials.', visual: () => h(RedoxLadder) },
        { kind: 'teach', title: 'Why this molecule?', text: ['• **2 electrons in, 1 by 1 out.** NADH gives two at once. The iron in complex III takes one at a time. The **semiquinone** is the step in between.', '• **It can go back.** Quinone and hydroquinone are close in energy.', '• **It carries H⁺.** That helps to build the proton gradient for ATP.', '• **It is greasy.** NADH dissolves in water and could not do this job.', '**The price:** if a semiquinone meets O₂, it can give it an electron. **Superoxide** forms, a harmful radical.'], remember: 'Ubiquinone is empty. Ubiquinol is loaded, like an alcohOL with OH.' },
        { kind: 'teach', title: 'More members of the family', text: ['• **Vitamin K** is a quinone. Its hydroquinone form helps to make clotting factors. **Warfarin** blocks the way back from the used form.', '• **Vitamin E** is a phenol. It gives an H atom to lipid radicals and stops the chain reaction: an **antioxidant**.', '• **Plastoquinone** does the taxi job in plants.', '• **Dopamine** is a catechol and can be oxidized to a quinone too.'] },
        { kind: 'match', title: 'Loaded or empty?', intro: 'Match each form with its description.', pairs: [['Hydroquinone', 'Two OH, aromatic ring'], ['Quinone', 'Two C=O, oxidized'], ['Semiquinone', 'Radical, halfway'], ['Ubiquinol', 'Loaded taxi, QH₂']] },
        { kind: 'mnemonic', title: 'Q is for queue', phrase: 'The Q taxi: TWO passengers get in together, but get out ONE by ONE', parts: [{ cue: 'Two in', means: 'From NADH through complex I' }, { cue: 'One by one', means: 'To the iron of complex III' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '5D.11-2b', prompt: 'What would happen without the long tail of ubiquinone?', options: ['It would drift off into the water, and electron flow would drop', 'It could no longer take up electrons', 'It would carry four electrons', 'Nothing'], answer: 0, why: ['The tail anchors it in the membrane.', 'That is the job of the head.', 'The head decides the number.', 'The complexes need it in the membrane.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Phenols', sources: [], note: 'OH on an aromatic ring.' },
    { id: 1, parent: 0, label: 'Acidity', sources: [], note: 'pKa 10. Charge shared at ortho and para.' },
    { id: 2, parent: 1, label: 'Nitro groups', sources: [], note: 'Ortho and para help much, meta little.' },
    { id: 3, parent: 0, label: 'Hydroquinone and quinone', sources: [], note: '2 electrons and 2 H⁺, both ways.' },
    { id: 4, parent: 3, label: 'Semiquinone', sources: [], note: 'The radical halfway.' },
    { id: 5, parent: 3, label: 'Ubiquinone', sources: [], note: 'Greasy taxi from complex I or II to III.' },
    { id: 6, parent: 0, label: 'Vitamins E and K', sources: [], note: 'Antioxidant, and clotting.' },
  ],
  connections: [
    { code: '5D.8', label: 'Alcohols', why: 'Compare acidity and oxidation.' },
    { code: '5D.12', label: 'Aromatic compounds', why: 'Why the ring is so stable.' },
    { code: '5D.5', label: 'Lipids', why: 'The isoprene tail and vitamins E and K.' },
    { code: '1D.7', label: 'Oxidative phosphorylation', why: 'The whole electron transport chain.' },
    { code: '5D.2', label: 'Amino acids', why: 'Tyrosine is a phenol.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 5D.', 'Scope and key rules follow a point list made from your books: UWorld Organic Chemistry pp. 113–169 and 315–317, and your question set on ubiquinone. The finished lessons were compared with them, and every answer key was worked by hand.', 'Lister, the apple, vitamins E and K and the tests with nitrophenol are general reference knowledge. pKa values and reduction potentials are rounded from standard tables.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice. The numbers are checked by automated tests.'],
}
