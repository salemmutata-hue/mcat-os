import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BaseSteps, CrewQuiz, DimerSteps, MismatchSteps, ProofSteps, TypoLab, UvTable } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.3 Repair of DNA: two lessons, in teaching order. */
export const repair: LearnSubtopic = {
  code: '1B.3',
  hook: 'Your DNA is damaged thousands of times a day in every cell. You notice nothing, because the repair crews never sleep.',
  passages: [
    {
      id: 'uv',
      title: 'Two sensitive strains',
      text: ['Three strains of bacteria are exposed to UV light on plates. Then the survivors are counted (Table 1). In a second experiment the researchers count how many new mutations each strain collects per division without any UV.'],
      figure: () => h(UvTable),
    },
  ],
  lessons: [
    {
      id: '1B.3-1',
      title: 'Typos while copying',
      emoji: '⌫',
      blurb: 'Choosing right, proofreading, and a second look.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'The delete key', emoji: '⌨️', text: ['Type a page as fast as you can. You’ll make mistakes. Most you catch **right away**: backspace, correct, go on. Those you miss, a friend finds later while **reading it over**.', 'DNA polymerase has a backspace key too. And the friend is called **mismatch repair**.'] },
        { kind: 'animate', title: 'Backspace', visual: ProofSteps, steps: ['A T slips in opposite a G. It should be C.', 'The pair has the wrong shape. The polymerase stalls.', 'Its **3′ → 5′ exonuclease** bites off the last letter.', 'Now the right one: C. On it goes.'] },
        { kind: 'teach', title: 'Three layers', text: ['**1. Choosing:** wrong pairs hardly fit. About 1 error in 10,000.', '**2. Proofreading:** 3′ → 5′ exonuclease. Hundreds to a thousand times better.', '**3. Mismatch repair:** right after copying. Another factor of a hundred to a thousand.', 'In the end about **1 error in 10 billion** letters.'], remember: 'Build 5′ to 3′, erase 3′ to 5′.' },
        { kind: 'explore', title: 'Switch off the layers', text: 'How many typos per division?', visual: () => h(TypoLab) },
        { kind: 'check', question: { id: '1B.3-1a', prompt: 'Why can the polymerase proofread only because it builds 5′ to 3′?', options: ['After biting off, there’s a normal 3′-OH, and the next dNTP brings the energy', 'Because exonucleases need RNA', 'Because T is at 5′', 'Because of ligase'], answer: 0, why: ['If it built the other way, the energy would leave with the bitten-off letter.', 'They don’t.', 'It is everywhere.', 'It isn’t involved.'] } },
        { kind: 'animate', title: 'The second look', visual: MismatchSteps, steps: ['Both letters are healthy, but they don’t fit: a bulge.', 'In many bacteria the **old** strand carries **methyl groups**, the new one not yet. So the new one is wrong.', 'A stretch of the **new** strand is removed.', 'Polymerase fills in, ligase joins.'] },
        { kind: 'teach', title: 'When it fails', text: ['In us the genes are called **MSH2** and **MLH1**, among others. (We recognize the new strand by its **nicks**, not by methyl groups.)', 'If one of them is inherited broken, typos pile up, above all in short repeats (**microsatellites**): **Lynch syndrome**, with a high risk of **colon cancer**.', '**If nobody repairs a mismatch**, the next round of copying makes it permanent: one of the two helices carries the **mutation**.'], remember: 'Repair before the next copy, otherwise it stays.' },
        { kind: 'mnemonic', title: 'Three layers', phrase: 'Pick, Peek, Patch', parts: [{ cue: 'Pick', means: 'Choose the right letter' }, { cue: 'Peek', means: 'Proofread, 3′ to 5′' }, { cue: 'Patch', means: 'Mismatch repair after copying' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.3-1b', prompt: 'Some bacteria can’t attach methyl groups. What goes wrong with mismatch repair?', options: ['It “corrects” the old, right strand about half of the time', 'It gets better', 'It stops proofreading', 'It cuts proteins'], answer: 0, why: ['Without the tag it is a coin toss.', 'It loses its guide.', 'That is part of the polymerase.', 'It works on DNA.'] } },
      ],
    },
    {
      id: '1B.3-2',
      title: 'Damage and its repair crews',
      emoji: '🚑',
      blurb: 'Sun, smoke, water and X-rays, and who mends what.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'A day at the beach', emoji: '🏖️', text: ['One hour of sun without sunscreen: in every exposed skin cell **thousands** of thymines are welded together. By evening your crews are working at full speed.', 'And even in the shade: just **water** and **oxygen** damage thousands of letters per cell and day. Without repair none of us would grow old.'] },
        { kind: 'animate', title: 'Base excision: one bad letter', visual: BaseSteps, steps: ['C loses its amino group and becomes **U**. No kink, but the wrong letter.', 'A **glycosylase** cuts the base from the sugar.', '**AP endonuclease** opens the backbone at the empty place.', 'Polymerase sets a C, ligase joins.'] },
        { kind: 'animate', title: 'Nucleotide excision: a bulky lump', visual: DimerSteps, steps: ['UV links two T: a **thymine dimer**.', 'The bend gives it away.', 'A cut on **both sides**: a whole stretch comes out.', 'The other strand is the template. Fill, join.'] },
        { kind: 'teach', title: 'Base or nucleotide?', text: ['**Base excision (BER):** small, no kink. **One base** is taken out. Uracil, oxidized G.', '**Nucleotide excision (NER):** bulky, bent. **A stretch** of 12 to 30. Dimers, tar from smoke.', 'If NER is broken: **xeroderma pigmentosum**. Every ray of sun is dangerous.', 'Both need an **intact opposite strand**. That’s one reason why DNA is double.'], remember: 'BER: Bit. NER: Needs a stretch.' },
        { kind: 'check', question: { id: '1B.3-2a', prompt: 'Why does the cell notice a U in DNA, but hardly a C that carried a methyl group and lost its amino group?', options: ['The second turns into T, a normal letter of DNA', 'It turns into G', 'Methyl groups hide it', 'It breaks the strand'], answer: 0, why: ['T looks innocent. So such places are hotspots for mutations.', 'It becomes T.', 'The result is simply T.', 'It doesn’t.'] } },
        { kind: 'teach', title: 'When both strands break', text: ['X-rays, some drugs: a **double-strand break**. No template opposite!', '• **Homologous recombination:** copy from the **sister chromatid**. Exact, but only in S and G₂. **BRCA1** and **BRCA2** help here.', '• **End joining (NHEJ):** just glue the ends. Fast, any time, but letters get lost.', 'Tools such as **CRISPR** use exactly these two ways.'], remember: 'Copy it carefully or glue it quickly.' },
        { kind: 'explore', title: 'Emergency calls', text: 'Six reports. Which crew do you send?', visual: () => h(CrewQuiz) },
        { kind: 'teach', title: 'Mutagen, mutation, cancer', text: ['**Damage** isn’t yet a **mutation**. It becomes one only when it is **copied**.', '**Mutagens:** UV, X-rays, tar; **intercalators** slip between the bases and cause frameshifts.', 'If the damage is too great, **p53** stops the cell cycle or lets the cell die (**apoptosis**). More in **1B.9**.', '**Ames test:** if a substance makes bacteria mutate more, it may also cause cancer.'], remember: 'Damage, copied, becomes mutation.' },
        { kind: 'mnemonic', title: 'Which crew?', phrase: 'Small Base: BER. Nasty kink: NER. Mixed-up pair: MMR', parts: [{ cue: 'Base', means: 'BER: glycosylase' }, { cue: 'Nasty', means: 'NER: bulky, dimers' }, { cue: 'Mixed-up', means: 'MMR: after copying' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.3-2b', prompt: 'Which order is right for base excision repair?', options: ['Glycosylase, AP endonuclease, polymerase, ligase', 'Ligase, polymerase, glycosylase, AP endonuclease', 'Helicase, primase, ligase, glycosylase', 'AP endonuclease, ligase, glycosylase, polymerase'], answer: 0, why: ['Pluck, cut, fill, join.', 'Joining comes last.', 'Those are for copying.', 'First the base must go.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'DNA repair', sources: [], note: 'In the end 1 error in 10¹⁰.' },
    { id: 1, parent: 0, label: 'While copying', sources: [], note: 'Choose, proofread 3′ to 5′.' },
    { id: 2, parent: 1, label: 'Mismatch repair', sources: [], note: 'New strand: no methyl. Lynch.' },
    { id: 3, parent: 0, label: 'Damage', sources: [], note: 'UV, water, oxygen, smoke, X-rays.' },
    { id: 4, parent: 3, label: 'Base excision', sources: [], note: 'One base. Glycosylase first.' },
    { id: 5, parent: 3, label: 'Nucleotide excision', sources: [], note: 'A stretch. Dimers. XP.' },
    { id: 6, parent: 3, label: 'Double-strand breaks', sources: [], note: 'Copy from the sister, or glue.' },
  ],
  connections: [
    { code: '1B.2', label: 'DNA replication', why: 'The polymerase that proofreads.' },
    { code: '1B.4', label: 'Genetic code', why: 'What a mutation does to the protein.' },
    { code: '1B.9', label: 'Control in eukaryotes', why: 'p53 and cancer.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides (chapter 29), your ReKap notes and the MCAT Review Sheets. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Why DNA has T, Lynch syndrome, xeroderma pigmentosum, double-strand breaks, BRCA, daily damage numbers, the Ames test and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
