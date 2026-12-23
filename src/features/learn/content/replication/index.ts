import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BandLab, CopySteps, CrewLab, EndSteps, ForkSteps, OriginLab, PulseTable, TelomereLab } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 1B.2 DNA replication: three lessons, in teaching order. */
export const replication: LearnSubtopic = {
  code: '1B.2',
  hook: 'Six billion letters copied in a few hours, with hardly a typo. Meet the crew that does it.',
  passages: [
    {
      id: 'pulse',
      title: 'Five seconds of radioactivity',
      text: ['Growing bacteria get radioactive thymidine for a moment. Then the DNA is taken apart into single strands and sorted by size. At once (5 s) or a little later (60 s) the researchers check how much of the label is in short pieces of 1000 to 2000 nucleotides.', 'They compare normal cells with a mutant M (Table 1).'],
      figure: () => h(PulseTable),
    },
  ],
  lessons: [
    {
      id: '1B.2-1',
      title: 'Half old, half new',
      emoji: '👯',
      blurb: 'Two strands, two templates, and the most beautiful experiment in biology.',
      covers: [0, 1],
      slides: [
        { kind: 'story', title: 'The locksmith', emoji: '🗝️', text: ['You have a key and a lock. If you lose the key, a locksmith can make it from the lock. If you lose the lock, they can make it from the key.', 'So a pair can turn itself into **two pairs**: take them apart, and rebuild the missing half for each. That’s exactly what DNA does. Watson and Crick saw it at once.'] },
        { kind: 'animate', title: 'One becomes two', visual: CopySteps, steps: ['A helix: two strands that fit together.', 'They are pulled apart.', 'Free nucleotides pair with each: A to T, G to C.', 'Two equal helices. Each keeps **one old strand**: **semiconservative**.'] },
        { kind: 'teach', title: 'Three ideas in 1957', text: ['• **Semiconservative:** each helix half old, half new.', '• **Conservative:** the old helix stays whole, the new one is all new.', '• **Dispersive:** old and new patches mixed in every strand.', '**Meselson and Stahl** grew bacteria in **heavy nitrogen** (¹⁵N), then moved them to light (¹⁴N). In a centrifuge DNA sorts itself by **density**.'], remember: 'Heavy sinks, light floats, hybrid in between.' },
        { kind: 'explore', title: 'Be Meselson and Stahl', text: 'Choose a hypothesis and let the cells divide. When does it break?', visual: () => h(BandLab) },
        { kind: 'check', question: { id: '1B.2-1a', prompt: 'What do you see after TWO rounds in light medium?', options: ['Half hybrid, half light', 'Only hybrid', 'Heavy and light', 'Only light'], answer: 0, why: ['4 helices, 2 of them with an old strand.', 'That is after one round.', 'Heavy is gone after the first round.', 'The old strands are still there.'] } },
        { kind: 'teach', title: 'Counting', text: ['After **n** rounds one helix has become **2ⁿ**.', '**2** of them are always hybrid (the two old strands), the rest are light.', '3 rounds: 8 helices, 2 hybrid, 6 light: share **1/4**.', '5 rounds: 32 helices, 2 hybrid: **1/16**.'], remember: 'Always two hybrids: 2 out of 2ⁿ.' },
        { kind: 'mnemonic', title: 'Remember the word', phrase: 'SEMI: a semi-detached house has one old and one new half', parts: [{ cue: 'Semi', means: 'Half of each helix is conserved' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.2-1b', prompt: 'Why was the SECOND round needed?', options: ['After the first, dispersive still fits', 'The bacteria were too few', 'The first showed nothing', 'To make heavy DNA'], answer: 0, why: ['Both give one hybrid band after one round.', 'That isn’t the reason.', 'It ruled out conservative.', 'That was before.'] } },
      ],
    },
    {
      id: '1B.2-2',
      title: 'The crew at the fork',
      emoji: '👷',
      blurb: 'Helicase, primase, polymerase, ligase: who does what.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'Building a road with one-way trucks', emoji: '🚧', text: ['A road crew must pave two lanes. But their paver can only drive in **one direction**. On one lane no problem: just follow the excavator.', 'On the other lane they’d be driving **away** from it. So: a piece, back again, a piece, back again. At the end someone fills the joints. That’s the whole secret of the **lagging strand**.'] },
        { kind: 'animate', title: 'At the fork', visual: ForkSteps, steps: ['The parent helix.', '**Helicase** unwinds it, with ATP.', '**SSB** proteins keep the strands apart. **Topoisomerase** takes out the twist ahead.', '**Primase** makes short **RNA primers**.', '**DNA polymerase III** builds 5′ to 3′: the **leading** strand in one go, the **lagging** one in **Okazaki fragments**.', '**Polymerase I** replaces RNA with DNA. It clears primers ahead of it with its **5′ → 3′** exonuclease (proofreading runs 3′ → 5′). **Ligase** joins.'] },
        { kind: 'teach', title: 'What the polymerase needs', text: ['• a **template** (read 3′ → 5′)', '• a **primer** with a free **3′-OH**: it can’t start by itself', '• **dNTPs** and **Mg²⁺**', 'The 3′-OH attacks the **α-phosphate**, pyrophosphate leaves. Its breakdown makes the step a one-way street.', 'It only ever builds **5′ → 3′**.', '**Beware:** “leading” and “lagging” are names for the **new** strands, not for the templates.'], remember: 'Reads 3′ to 5′, writes 5′ to 3′.' },
        { kind: 'check', question: { id: '1B.2-2a', prompt: 'Template: 3′-TACGGA-5′. Which strand is made?', options: ['5′-ATGCCT-3′', '3′-ATGCCT-5′', '5′-UACGGA-3′', '5′-AGGCAT-3′'], answer: 0, why: ['Antiparallel and matching.', 'It would be parallel.', 'U is not in DNA.', 'That is the template itself, read from 5′.'] } },
        { kind: 'explore', title: 'Send someone home', text: 'What happens at the fork when one is missing?', visual: () => h(CrewLab) },
        { kind: 'match', title: 'Tools and jobs', intro: 'Match crew member and job.', pairs: [['Helicase', 'Unwinds'], ['Primase', 'Makes RNA starters'], ['Ligase', 'Joins the pieces'], ['Topoisomerase', 'Takes out the twist']] },
        { kind: 'teach', title: 'Bacteria and us', text: ['**Bacteria:** pol III builds, pol I removes primers. Fragments of 1000 to 2000. Up to about 1000 letters per second.', '**Eukaryotes:** pol **α** starts (with primase), pol **ε** and **δ** build. Fragments of only 100 to 200. Roughly 50 to 90 per second. All in the **S phase**.', 'A **sliding clamp** (PCNA in us) keeps the polymerase on the DNA.'], remember: 'Bacteria: fast, one origin. We: slow, very many.' },
        { kind: 'mnemonic', title: 'The order at the fork', phrase: 'Hungry Students Take Pizza, Pasta, Pie, Lasagna', parts: [{ cue: 'Hungry Students Take', means: 'Helicase, SSB, Topoisomerase' }, { cue: 'Pizza', means: 'Primase' }, { cue: 'Pasta, Pie', means: 'Polymerase III, Polymerase I' }, { cue: 'Lasagna', means: 'Ligase' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.2-2b', prompt: 'What is at the 5′ end of a FRESH Okazaki fragment?', options: ['RNA', 'A telomere', 'A free 3′-OH', 'A protein'], answer: 0, why: ['The primer.', 'That is at the end of the chromosome.', 'That is at the other end.', 'There is none.'] } },
      ],
    },
    {
      id: '1B.2-3',
      title: 'Starting points and end problems',
      emoji: '🏁',
      blurb: 'Why we need thousands of origins, and why our ends get shorter.',
      covers: [3, 4],
      slides: [
        { kind: 'story', title: 'Shoelaces', emoji: '👟', text: ['At the end of every shoelace sits a little plastic sleeve. If it breaks, the lace frays.', 'Our chromosomes have sleeves too: **telomeres**. And with nearly every division a little is snipped off.'] },
        { kind: 'explore', title: 'How long does it take?', text: 'Copy a human chromosome from one origin. Then use more.', visual: () => h(OriginLab) },
        { kind: 'teach', title: 'Origins', text: ['An **origin of replication** is a place where the strands open first. It is rich in **A-T**.', 'Proteins recognize it and load the helicase. **Two forks** run off in **both directions**.', '**Bacteria:** 1 origin on a circular chromosome. **Eukaryotes:** very many on each linear one.', 'Each origin may fire **only once** per cell cycle, otherwise pieces would be doubled.'], remember: 'One bubble, two forks.' },
        { kind: 'check', question: { id: '1B.2-3a', prompt: 'How many forks work in a chromosome with 40 active origins?', options: ['80', '40', '20', '1'], answer: 0, why: ['Two for each.', 'That is one for each.', 'That would be half.', 'That is far too few.'] } },
        { kind: 'animate', title: 'The end problem', visual: EndSteps, steps: ['One strand sticks out at its 3′ end.', 'The last primer sits right at the edge.', 'It is removed, and there’s **no 3′-OH** further out. The gap stays.', '**Telomerase** brings its own RNA and lengthens the 3′ end of the **old** strand.', 'Now primase finds room again, and the gap can be filled.'] },
        { kind: 'explore', title: 'The cell’s clock', text: 'Let it divide, with and without telomerase.', visual: () => h(TelomereLab) },
        { kind: 'teach', title: 'Telomerase', text: ['A **reverse transcriptase** with its own **RNA template**. It adds **TTAGGG**.', '**Active** in germ cells, embryonic stem cells and about **90% of cancers**. **Quiet** in most body cells.', '**Telomeres** carry no genes. They protect the ends, so that the cell doesn’t take them for a break.'], remember: 'Telomerase: RNA inside, makes DNA.' },
        { kind: 'mnemonic', title: 'Why the ends shrink', phrase: 'No room for a new start at the end of the cart', parts: [{ cue: 'No new start', means: 'The last primer can’t be replaced' }, { cue: 'End', means: 'Only linear chromosomes have the problem' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '1B.2-3b', prompt: 'A drug blocks telomerase. Which cells does it hit, after many divisions?', options: ['Cancer cells that divide without end', 'Resting neurons', 'Red blood cells', 'Bacteria in the gut'], answer: 0, why: ['Their telomeres shorten until they stop.', 'They no longer divide.', 'They have no nucleus.', 'They have a circle.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'Replication', sources: [], note: 'One helix becomes two. S phase.' },
    { id: 1, parent: 0, label: 'Semiconservative', sources: [], note: 'Meselson and Stahl. 2 of 2ⁿ hybrid.' },
    { id: 2, parent: 0, label: 'Fork', sources: [], note: 'Helicase, SSB, topoisomerase.' },
    { id: 3, parent: 2, label: 'Polymerase', sources: [], note: 'Template, primer, dNTP. 5′ to 3′.' },
    { id: 4, parent: 2, label: 'Lagging strand', sources: [], note: 'Okazaki fragments, pol I, ligase.' },
    { id: 5, parent: 0, label: 'Origins', sources: [], note: 'One in bacteria, very many in us.' },
    { id: 6, parent: 0, label: 'Ends', sources: [], note: 'Telomeres, telomerase.' },
  ],
  connections: [
    { code: '1B.1', label: 'Nucleic acid structure', why: 'Pairing and direction.' },
    { code: '1B.3', label: 'Repair of DNA', why: 'What happens to the typos.' },
    { code: '2C.1', label: 'Mitosis', why: 'What becomes of the two copies.' },
    { code: '4E.1', label: 'Atomic nucleus', why: 'Isotopes: ¹⁴N and ¹⁵N.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 1B.', 'Scope and key rules follow a point list made from your class slides (chapter 29, replication, and chapter 4), Examkrackers Biology pp. 27–28, Kaplan Biology and your molecular biology question set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'Polymerases of eukaryotes, the clamp, the share of cancers with telomerase, the chromosome length used in the tool and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
