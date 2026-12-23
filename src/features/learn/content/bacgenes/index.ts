import { createElement as h } from 'react'
import type { LearnSubtopic } from '../../types'
import { BarrierLab, ConjugationSteps, EfficiencyLab, HfrLab, JumpSteps, MatingTable, PlasmidLab, TransformSteps } from './visuals'
import { questions } from './questions'

const HOOK_NOTE = 'Original memory hook, written for MCAT OS.'

/** 2B.4 Genetics of prokaryotic cells: four lessons, in teaching order. */
export const bacterialGenes: LearnSubtopic = {
  code: '2B.4',
  hook: 'Bacteria don’t have sex. But they swap genes like trading cards, even with strangers.',
  passages: [
    {
      id: 'mating',
      title: 'Interrupted at the bridge',
      text: ['An Hfr strain with the working genes a, b and c is mixed with an F⁻ strain that lacks all three. At certain times a blender shakes the pairs apart. Then the mix is spread on plates with streptomycin, to which only the recipients are resistant, and tested for each gene (Table 1).'],
      figure: () => h(MatingTable),
    },
  ],
  lessons: [
    {
      id: '2B.4-1',
      title: 'The small extra ring',
      emoji: '💍',
      blurb: 'Plasmids: DNA beside the chromosome.',
      covers: [0],
      slides: [
        { kind: 'story', title: 'A phone and a memory card', emoji: '💾', text: ['Your phone works without a **memory card**. But a card with the right app on it can save the day. And you can slip it to a friend.', 'For a bacterium that’s a **plasmid**.'] },
        { kind: 'explore', title: 'Who survives the dish?', text: 'Switch the plasmid and the antibiotic.', visual: () => h(PlasmidLab) },
        { kind: 'teach', title: 'Plasmids', text: ['**Small, circular, extragenomic.** With its own origin of replication, so it’s copied on its own.', '**Not needed** in everyday life, but useful in need: **resistance**, toxins, digesting odd foods.', 'A plasmid that can also **join the chromosome** is an **episome**, such as the F factor.', '**In the lab** it’s a taxi for genes (**1B**).'], remember: 'Extra, not essential.' },
        { kind: 'mnemonic', title: 'Plasmid', phrase: 'A spare ring in the pocket', parts: [{ cue: 'spare', means: 'Not needed for everyday life' }, { cue: 'ring', means: 'Circular DNA' }, { cue: 'pocket', means: 'Beside the chromosome, easy to pass on' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.4-1a', prompt: 'You grow a resistant strain for weeks without antibiotic. More and more cells lose the plasmid. Why?', options: ['Copying it costs energy and brings nothing now', 'The antibiotic was holding it together', 'Plasmids always last only a week', 'The chromosome dissolves it'], answer: 0, why: ['Without selection, the lighter-packed ones win.', 'It selected, it didn’t glue.', 'No fixed lifespan.', 'No.'] } },
      ],
    },
    {
      id: '2B.4-2',
      title: 'Picked up off the street',
      emoji: '🧬',
      blurb: 'Transformation, and how well it works.',
      covers: [1],
      slides: [
        { kind: 'story', title: 'The recipe on the sidewalk', emoji: '📄', text: ['Someone has died, and their recipes blow through the street. You pick up a page, take it home and stick it into your own cookbook. From now on you can make **their** soup.', 'In 1928 Griffith saw exactly that, in bacteria. Only he didn’t know yet what the paper was: **DNA** (**1C.1**).'] },
        { kind: 'animate', title: 'Transformation', visual: TransformSteps, steps: ['A dead cell leaves **fragments** of DNA behind.', 'A **competent** cell takes one up. Some can by nature, others need **heat shock with calcium** or **electricity**.', 'The piece is built in by **recombination**. A plasmid may also stay a ring.', 'New trait: here a **capsule** that protects from phagocytes.'] },
        { kind: 'explore', title: 'How well did it work?', text: 'Count, weigh, and scale up.', visual: () => h(EfficiencyLab) },
        { kind: 'teach', title: 'The math', text: ['**Efficiency = colonies ÷ µg of DNA × (total volume ÷ plated volume).**', '150 colonies, 0.01 µg, 100 of 1,000 µL: 150 ÷ 0.01 × 10 = **1.5 × 10⁵ per µg**.'], remember: 'First per µg, then for the whole tube.' },
        { kind: 'mnemonic', title: 'Transformation', phrase: 'Transform: take it from the floor', parts: [{ cue: 'floor', means: 'Naked DNA from outside, no partner, no phage' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.4-2a', prompt: 'Heat-killed bacteria are treated with DNase before being mixed with live harmless ones. What do you expect?', options: ['No transformation', 'Even more transformation', 'The dead ones come alive', 'The harmless ones die'], answer: 0, why: ['The message has been shredded.', 'The DNA is broken.', 'No.', 'DNase doesn’t get into intact cells.'] } },
      ],
    },
    {
      id: '2B.4-3',
      title: 'The bridge',
      emoji: '🌉',
      blurb: 'Conjugation, F and Hfr.',
      covers: [2],
      slides: [
        { kind: 'story', title: 'File sharing', emoji: '📲', text: ['You hold two phones together, and a file goes across. Afterward **both** have it. It was copied, not moved.', 'That’s conjugation. The file even contains the program for **sharing**.'] },
        { kind: 'animate', title: 'F⁺ meets F⁻', visual: ConjugationSteps, steps: ['The **F plasmid** (fertility) carries the building plan for the **sex pilus**.', 'The pilus grabs the partner and shortens: a bridge.', '**One strand** crosses. Both sides fill in the missing one.', 'The recipient can now build bridges itself.'] },
        { kind: 'explore', title: 'Hfr: the whole chromosome on a leash', text: 'Pull the pair apart at different times.', visual: () => h(HfrLab) },
        { kind: 'teach', title: 'Hfr', text: ['**F joins the chromosome** by recombination. When it starts across, it pulls the **chromosomal genes** along.', '**High frequency of recombination:** the recipient swaps the new genes into its own chromosome.', 'The bridge usually **breaks early**. So the recipient usually stays **F⁻**.', '**The order of arrival is a map** of the genes.'], remember: 'F⁺: both F⁺. Hfr: genes yes, F rarely.' },
        { kind: 'mnemonic', title: 'Conjugation', phrase: 'Conjugal visit', parts: [{ cue: 'visit', means: 'It takes real contact, one way, from F⁺ to F⁻' }], note: 'A classic memory line.' },
        { kind: 'check', question: { id: '2B.4-3a', prompt: 'One F⁺ cell is dropped into a flask of 1,000 F⁻ cells. After a day of conjugating', options: ['almost all are F⁺', 'still just one is F⁺', 'all are F⁻', 'all are Hfr'], answer: 0, why: ['Every new F⁺ becomes a donor itself.', 'It spreads by copying.', 'It’s not lost.', 'That happens rarely.'] } },
      ],
    },
    {
      id: '2B.4-4',
      title: 'Jumping genes and four routes',
      emoji: '🦗',
      blurb: 'Transposons, and telling the routes apart.',
      covers: [3],
      slides: [
        { kind: 'story', title: 'Speckled corn', emoji: '🌽', text: ['Barbara **McClintock** looked at speckled corn kernels and concluded: there must be genes that **jump**. For decades she was hardly believed.', 'In 1983 she got the Nobel Prize for it.'] },
        { kind: 'animate', title: 'Cut, jump, paste', visual: JumpSteps, steps: ['A **transposon** often carries the gene for its own scissors: **transposase**.', 'It’s cut out (some are **copied** instead).', 'It’s inserted elsewhere, in the chromosome or in a **plasmid**.', 'It can **break** a gene, or bring resistance along.'] },
        { kind: 'teach', title: 'Not only in bacteria', text: ['**Eukaryotes** have them too. Nearly half of **your** genome comes from old jumpers.', '**Retrotransposons** jump by an **RNA** copy that is turned back into DNA, like a retrovirus (**2B.6**).', 'If one hops onto a plasmid, resistance can travel on by **conjugation**.'], remember: 'It jumps within a cell. To travel, it needs a plasmid or a phage.' },
        { kind: 'explore', title: 'Block the route', text: 'Which barrier stops which route?', visual: () => h(BarrierLab) },
        { kind: 'match', title: 'Four words', intro: 'How does the gene travel?', pairs: [['Naked DNA from the surroundings', 'Transformation'], ['A bridge between two cells', 'Conjugation'], ['A phage as courier', 'Transduction'], ['Hops within the DNA', 'Transposition']] },
        { kind: 'mnemonic', title: 'Three routes', phrase: 'Form from the floor, conjugate by contact, duct through a phage', parts: [{ cue: 'floor', means: 'Transformation: free DNA' }, { cue: 'contact', means: 'Conjugation: pilus' }, { cue: 'duct', means: 'Transduction: a phage carries it' }], note: HOOK_NOTE },
        { kind: 'check', question: { id: '2B.4-4a', prompt: 'Genes travel between two strains even though a filter keeps the cells apart and DNase is in the medium. Which route?', options: ['Transduction', 'Transformation', 'Conjugation', 'None is possible'], answer: 0, why: ['Phages fit through the filter, and their coat protects the DNA.', 'DNase would stop it.', 'The filter would stop it.', 'One is left.'] } },
      ],
    },
  ],
  questions,
  mindMap: [
    { id: 0, parent: -1, label: 'New genes for bacteria', sources: [], note: 'Fission makes only copies.' },
    { id: 1, parent: 0, label: 'Plasmid', sources: [], note: 'A small extra ring.' },
    { id: 2, parent: 0, label: 'Transformation', sources: [], note: 'Naked DNA from outside.' },
    { id: 3, parent: 0, label: 'Conjugation', sources: [], note: 'By a pilus, F⁺ to F⁻.' },
    { id: 4, parent: 3, label: 'Hfr', sources: [], note: 'F in the chromosome pulls genes along.' },
    { id: 5, parent: 0, label: 'Transduction', sources: [], note: 'A phage as courier.' },
    { id: 6, parent: 0, label: 'Transposons', sources: [], note: 'Jump, also in us.' },
  ],
  connections: [
    { code: '2B.3', label: 'Resistance', why: 'What these routes spread.' },
    { code: '2B.6', label: 'Transduction', why: 'The courier’s side of the story.' },
    { code: '1C.1', label: 'DNA as genetic material', why: 'Griffith and Avery used transformation.' },
    { code: '1B.8', label: 'Operons', why: 'How the new genes are switched.' },
  ],
  sources: ['Outline points: AAMC “What’s on the MCAT Exam?”, category 2B.', 'Written with a point list from your Kaplan Biology (chapter 1), Princeton Biology and UWorld Biology books and your McGraw-Hill set. The finished lessons were compared with that list, and every answer key was worked by hand.', 'McClintock, the share of jumpers in our genome, heat shock with calcium, how plasmids get lost and the everyday stories are general reference knowledge.', 'Explanations, drawings, memory hooks (except the classic line) and questions are original, written for MCAT OS. The passage data are made up for practice.'],
}
